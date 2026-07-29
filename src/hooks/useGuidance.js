import { useState, useCallback, useRef } from 'react';
import prompts, { buildGuidancePrompt, buildUnderstandPrompt } from '../prompts.js';
import { detectCrisis, CRISIS_MESSAGE } from '../crisisDetection.js';

const API_CONFIG = {
  OPENAI_PROXY_URL: 'https://ai-gateway-production-0388.up.railway.app/api/v1/openai-proxy',
  CONVERSATIONS_URL: 'https://ai-gateway-production-0388.up.railway.app/api/v1/conversations'
};

// The gateway rejects unauthenticated /api/** calls with 401. This key identifies Epic
// for per-caller rate limiting and revocation — it is inlined into a public bundle at
// build time, so treat it as an identifier, not a secret. Injected by CI from a repo
// secret; absent in local dev, where the header is omitted rather than sent as
// "undefined" so the failure mode stays an honest 401.
const GATEWAY_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  ...(import.meta.env.VITE_AI_GATEWAY_API_KEY
    ? { 'X-API-Key': import.meta.env.VITE_AI_GATEWAY_API_KEY }
    : {})
};

const OPENAI_MODEL = 'gpt-4.1-nano';

// Guidance mode asks for 5-7 passages at 4-6 lines of context, which lands near
// 1,100 completion tokens. The previous 1,000 ceiling sat below what the prompt
// demanded, so answers truncated mid-structure and failed to parse.
const OPENAI_MAX_TOKENS = 1600;

// Retry configuration for transient failures (network blips, empty responses, 5xx)
const MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 600;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Resolves which system prompt, per-scripture instruction, and user-label to use
// for a given mode. Pure function — exported for testing.
//
// Supported modes:
//   'guidance'  - warm, personalized spiritual support (default)
//   'understand'- in-depth explanation of a specific verse reference
//   'reflect'   - ONE passage to dwell on + an open question (depth over volume)
//   'socratic'  - responds with questions, not verdicts
export const resolveMode = (mode, selectedText) => {
  const named = selectedText && selectedText !== 'ALL' ? ` (${selectedText})` : '';

  switch (mode) {
    case 'understand':
      return {
        systemPrompt: prompts.understandSystem.prompt,
        userPrompt: buildUnderstandPrompt(selectedText),
        userPrefix: "User's question"
      };
    case 'reflect':
      return {
        systemPrompt: prompts.reflectSystem.prompt,
        // Reflect and Socratic are mode-driven rather than template-driven; the
        // chosen text is conveyed by name and enforced by the system prompt.
        userPrompt: `Offer one passage to reflect on${named ? ` from the selected text${named}` : ''}.`,
        userPrefix: "User's situation"
      };
    case 'socratic':
      return {
        systemPrompt: prompts.socraticSystem.prompt,
        userPrompt: `Respond with open questions in the spirit of the chosen tradition${named}.`,
        userPrefix: "User's situation"
      };
    case 'guidance':
    default:
      return {
        systemPrompt: prompts.system.prompt,
        userPrompt: buildGuidancePrompt(selectedText),
        userPrefix: "User's situation"
      };
  }
};

export const useGuidance = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState('');
  const [conversations, setConversations] = useState([]);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const abortControllerRef = useRef(null);

  const clearResponse = useCallback(() => {
    setResponse('');
  }, []);

  const saveConversation = useCallback(async ({ userInput, aiResponse, timestamp, book }) => {
    try {
      await fetch(API_CONFIG.CONVERSATIONS_URL, {
        method: 'POST',
        headers: GATEWAY_HEADERS,
        body: JSON.stringify({
          userInput,
          aiResponse,
          timestamp,
          book
        })
      });
    } catch (error) {
      console.error('Error saving conversation:', error);
    }
  }, []);

  // `shareAnonymously` gates publication to the community archive. What people
  // type here reveals religious belief and personal circumstance, which is
  // special-category data under GDPR Article 9 — it needs explicit opt-in, so
  // this defaults to false and the caller must pass true deliberately.
  const seekGuidance = useCallback(async (userInput, selectedText, mode = 'guidance', shareAnonymously = false) => {
    if (!userInput.trim()) return;

    // IDEOLOGY (crisis-aware compassion): if the seeker is in acute distress,
    // no tradition wants a verse-dump. Lead with human warmth and real-world
    // help instead of calling the model at all. Nothing here is ever stored.
    const crisis = detectCrisis(userInput);
    if (crisis.isCrisis) {
      const resourceLines = CRISIS_MESSAGE.resources
        .map((r) => `${r.label}: ${r.url}`)
        .join('\n');
      setResponse(
        `${CRISIS_MESSAGE.title}\n\n${CRISIS_MESSAGE.body}\n\n${resourceLines}\n\n${CRISIS_MESSAGE.closing}`
      );
      return;
    }

    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    setIsLoading(true);
    setResponse('');

    // Resolve prompts for the selected mode (guidance | understand | reflect | socratic)
    const { systemPrompt, userPrompt, userPrefix } = resolveMode(mode, selectedText);
    const askedAt = new Date().toISOString();

    // IDEOLOGY (honor difference): when drawing on ALL texts, ask the model to
    // surface genuine divergence between traditions, not just forced unity.
    const comparativeAddon = selectedText === 'ALL' ? `\n\n${prompts.comparativeNote}` : '';

    const requestBody = JSON.stringify({
      model: OPENAI_MODEL,
      maxTokens: OPENAI_MAX_TOKENS,
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: `${userPrompt}${comparativeAddon}\n\n${userPrefix}: ${userInput}`
        }
      ]
    });

    // Performs a single request attempt and returns the message content.
    // Throws on transient failures so the caller can retry.
    const attemptRequest = async () => {
      const response = await fetch(API_CONFIG.OPENAI_PROXY_URL, {
        method: 'POST',
        headers: GATEWAY_HEADERS,
        body: requestBody,
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error('OpenAI proxy response did not include message content');
      }

      return content;
    };

    try {
      let content;
      let lastError;

      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
          content = await attemptRequest();
          break;
        } catch (error) {
          // Never retry a user-cancelled request
          if (error.name === 'AbortError') {
            throw error;
          }

          lastError = error;
          console.warn(`Guidance request attempt ${attempt} of ${MAX_RETRIES} failed:`, error);

          // If we have retries left, wait with exponential backoff and try again
          if (attempt < MAX_RETRIES) {
            await sleep(RETRY_BASE_DELAY_MS * attempt);
          }
        }
      }

      if (!content) {
        throw lastError || new Error('Failed to receive guidance after retries');
      }

      // Set the raw response - processing will be done in the component
      setResponse(content);

      if (shareAnonymously) {
        saveConversation({
          userInput,
          aiResponse: content,
          timestamp: askedAt,
          book: selectedText
        });
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        // Request was cancelled, don't show error
        return;
      }
      console.error('Error:', error);
      setResponse('Sorry, there was an error processing your request. Please try again.');
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [saveConversation]);

  // Fetch conversations with pagination
  const fetchConversations = useCallback(async (page = 1, limit = 20, sort = 'timestamp', order = 'desc', filters = {}) => {
    setConversationsLoading(true);

    try {
      const url = new URL(API_CONFIG.CONVERSATIONS_URL);
      url.searchParams.append('page', page.toString());
      url.searchParams.append('limit', limit.toString());
      url.searchParams.append('sort', sort);
      url.searchParams.append('order', order);
      if (filters.book) {
        url.searchParams.append('book', filters.book);
      }
      if (filters.from) {
        url.searchParams.append('from', filters.from);
      }
      if (filters.to) {
        url.searchParams.append('to', filters.to);
      }

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: GATEWAY_HEADERS
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setConversations(data.conversations || []);
      setPagination(data.pagination || null);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setConversations([]);
      setPagination(null);
    } finally {
      setConversationsLoading(false);
    }
  }, []);

  return {
    isLoading,
    response,
    clearResponse,
    seekGuidance,
    conversations,
    conversationsLoading,
    pagination,
    fetchConversations
  };
};
