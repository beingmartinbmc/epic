import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useGuidance } from '../hooks/useGuidance.js';
import { SCRIPTURES, getScripture } from '../scriptures.js';
import { parseResponse } from '../responseParser.js';
import { cleanUrl } from '../utils.js';
import './ConversationsPage.css';

const BOOK_FILTERS = [{ id: '', label: 'All Books' }, ...SCRIPTURES.filter((s) => s.id !== 'ALL')];

const TIME_RANGES = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'custom', label: 'Custom Range' }
];

const daysAgoIso = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
};

const dateInputToIso = (dateValue, boundary) => {
  const date = new Date(`${dateValue}T00:00:00`);
  if (boundary === 'end') {
    date.setHours(23, 59, 59, 999);
  }
  return date.toISOString();
};

// Renders a stored answer using the same parser as the live response view, so
// the archive and the app can never drift apart in how they read the contract.
const StoredResponse = ({ response }) => {
  const { quotes, summary, divergence } = parseResponse(response);

  if (quotes.length === 0 && !summary) {
    return <div className="formatted-text">{response}</div>;
  }

  return (
    <>
      {quotes.map((quote, index) => {
        const url = cleanUrl(quote.referenceUrl);
        return (
          <div key={index} className="formatted-quote">
            <div className="quote-label">Quote:</div>
            <blockquote className="quote-text">{quote.quote}</blockquote>
            {quote.source && (
              <div className="formatted-source">
                <div className="source-label">Source:</div>
                <div className="source-text">{quote.source}</div>
              </div>
            )}
            {url && (
              <div className="formatted-reference">
                <a href={url} target="_blank" rel="noopener noreferrer" className="reference-link">
                  <i className="fas fa-external-link-alt"></i> View Reference
                </a>
              </div>
            )}
            {quote.context && (
              <div className="formatted-context">
                <div className="context-label">Context:</div>
                <div className="context-text">{quote.context}</div>
              </div>
            )}
          </div>
        );
      })}

      {divergence && (
        <div className="formatted-summary">
          <div className="summary-label">Where these traditions differ:</div>
          <div className="summary-text">{divergence}</div>
        </div>
      )}

      {summary && (
        <div className="formatted-summary">
          <div className="summary-label">Summary:</div>
          <div className="summary-text">{summary}</div>
        </div>
      )}
    </>
  );
};

const ConversationsPage = () => {
  const { conversations, conversationsLoading, pagination, fetchConversations } = useGuidance();
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [selectedBook, setSelectedBook] = useState('');
  const [timeRange, setTimeRange] = useState('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const toggleExpand = (id) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const buildFilters = useCallback(() => {
    const filters = {};
    if (selectedBook) {
      filters.book = selectedBook;
    }

    if (timeRange === 'today') {
      const from = new Date();
      from.setHours(0, 0, 0, 0);
      filters.from = from.toISOString();
    } else if (timeRange === '7d') {
      filters.from = daysAgoIso(7);
    } else if (timeRange === '30d') {
      filters.from = daysAgoIso(30);
    } else if (timeRange === 'custom') {
      if (customFrom) {
        filters.from = dateInputToIso(customFrom, 'start');
      }
      if (customTo) {
        filters.to = dateInputToIso(customTo, 'end');
      }
    }

    return filters;
  }, [selectedBook, timeRange, customFrom, customTo]);

  useEffect(() => {
    fetchConversations(currentPage, 20, 'timestamp', 'desc', buildFilters());
  }, [currentPage, buildFilters, fetchConversations]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value);
    setCurrentPage(1);
    setExpandedIds(new Set());
  };

  const clearFilters = () => {
    setSelectedBook('');
    setTimeRange('all');
    setCustomFrom('');
    setCustomTo('');
    setCurrentPage(1);
    setExpandedIds(new Set());
  };

  const formatTimestamp = (timestamp) => new Date(timestamp).toLocaleString();

  // A stored record may carry several books (an all-texts answer) or one.
  const sourceOf = (conversation) => {
    const books = conversation.books || [];
    if (books.length > 1) return getScripture('ALL');
    return getScripture(books[0] || conversation.optionChosen);
  };

  return (
    <div className="conversations-page">
      <div className="conversations-page-nav">
        <Link to="/" className="back-link">
          <i className="fas fa-arrow-left"></i>
          Back to Home
        </Link>
      </div>

      <div className="conversations-page-header">
        <h1>Shared Reflections</h1>
        <p>Questions people chose to share anonymously, and the guidance they received</p>
      </div>

      <div className="conversation-filters" aria-label="Conversation filters">
        <div className="filter-field">
          <label htmlFor="book-filter">Book</label>
          <select
            id="book-filter"
            value={selectedBook}
            onChange={handleFilterChange(setSelectedBook)}
          >
            {BOOK_FILTERS.map((book) => (
              <option key={book.id || 'all'} value={book.id}>
                {book.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="time-filter">Time Range</label>
          <select
            id="time-filter"
            value={timeRange}
            onChange={handleFilterChange(setTimeRange)}
          >
            {TIME_RANGES.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        {timeRange === 'custom' && (
          <>
            <div className="filter-field">
              <label htmlFor="from-filter">From</label>
              <input
                id="from-filter"
                type="date"
                value={customFrom}
                onChange={handleFilterChange(setCustomFrom)}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="to-filter">To</label>
              <input
                id="to-filter"
                type="date"
                value={customTo}
                onChange={handleFilterChange(setCustomTo)}
              />
            </div>
          </>
        )}

        <button className="clear-filters-btn" type="button" onClick={clearFilters}>
          Clear Filters
        </button>
      </div>

      {conversationsLoading ? (
        <div className="conversations-loading">
          <div className="spinner"></div>
          <p>Loading reflections...</p>
        </div>
      ) : (
        <>
          <div className="conversations-list">
            {conversations.map((conversation) => {
              const isExpanded = expandedIds.has(conversation._id);
              const source = sourceOf(conversation);
              const books = conversation.books || [];
              return (
                <div key={conversation._id} className="conversation-card">
                  <button
                    className="conversation-toggle"
                    onClick={() => toggleExpand(conversation._id)}
                    aria-expanded={isExpanded}
                  >
                    <div className="conversation-toggle-left">
                      <span className="source-icon">{source.glyph}</span>
                      <div className="conversation-toggle-text">
                        <span className="source-name">
                          {books.length > 1 ? 'Multiple Sacred Texts' : source.label}
                        </span>
                        <p className="question-preview">{conversation.userInput}</p>
                      </div>
                    </div>
                    <div className="conversation-toggle-right">
                      <span className="conversation-timestamp">
                        {formatTimestamp(conversation.timestamp)}
                      </span>
                      <i className={`fas fa-chevron-down expand-icon ${isExpanded ? 'expanded' : ''}`}></i>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="conversation-body">
                      <div className="ai-response">
                        <strong>Guidance:</strong>
                        <div className="formatted-response">
                          <StoredResponse response={conversation.aiResponse} />
                        </div>
                      </div>

                      <div className="conversation-meta">
                        {books.slice(0, 4).map((book) => (
                          <span key={book} className="book-chip">
                            {getScripture(book).label}
                          </span>
                        ))}
                        {books.length > 4 && (
                          <span className="book-chip">
                            +{books.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!conversations.length && (
            <div className="empty-conversations">
              No reflections match these filters.
            </div>
          )}

          {pagination && (
            <div className="conversations-pagination">
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(pagination.prevPage)}
                disabled={!pagination.hasPrevPage}
              >
                <i className="fas fa-chevron-left"></i>
                Previous
              </button>

              <span className="pagination-info">
                Page {pagination.currentPage} of {pagination.totalPages}
                ({pagination.totalCount} total reflections)
              </span>

              <button
                className="pagination-btn"
                onClick={() => handlePageChange(pagination.nextPage)}
                disabled={!pagination.hasNextPage}
              >
                Next
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ConversationsPage;
