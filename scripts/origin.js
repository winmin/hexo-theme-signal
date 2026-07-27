'use strict';

var URL = require('url').URL;

function compactText(value, limit) {
  if (value === null || typeof value === 'undefined') return '';

  try {
    return String(value)
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, limit);
  } catch (error) {
    return '';
  }
}

function externalHttpUrl(value) {
  var parsed;
  var source = compactText(value, 2048);

  if (!source) return '';

  try {
    parsed = new URL(source);
  } catch (error) {
    return '';
  }

  if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
      parsed.username || parsed.password) {
    return '';
  }

  return parsed.toString();
}

function normalizeAuthors(value) {
  var authors = Array.isArray(value) ? value : (value ? [value] : []);

  return authors
    .slice(0, 12)
    .map(function (author) {
      return compactText(author, 120);
    })
    .filter(Boolean);
}

function validDateText(value) {
  var text = compactText(value, 40);
  return text && isFinite(Date.parse(text)) ? text : '';
}

hexo.extend.helper.register('signal_origin', function (post) {
  var raw = post && post.origin;
  var readTime;
  var site;
  var url;

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  site = compactText(raw.site, 120);
  url = externalHttpUrl(raw.url);
  if (!site || !url) return null;

  readTime = parseInt(raw.read_time, 10);
  if (!isFinite(readTime) || readTime < 1 || readTime > 999) readTime = null;

  return {
    site: site,
    url: url,
    publishedAt: validDateText(raw.published_at),
    authors: normalizeAuthors(raw.authors),
    readTime: readTime,
    note: compactText(raw.note, 320),
    canonical: raw.canonical === true
  };
});
