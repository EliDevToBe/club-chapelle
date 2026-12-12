import { z } from "zod";

/**
 * URL checks for values that end up in `href` / `src` attributes. Only the forms
 * below are accepted: no `javascript:`, `data:`, protocol-relative `//host`, or
 * any other scheme.
 */

// Matches exactly the URL scheme names "http" or "https" (without the colon).
const HTTP_PROTOCOL_PATTERN = /^https?$/;

// Matches an absolute http(s) URL written out with "://" and a host (any case).
// `z.url` alone also accepts forms like "https:host" that links treat as site paths.
const ABSOLUTE_HTTP_URL_PATTERN = /^https?:\/\/[^/\\\s]/i;

// Matches a site-relative path: a single leading "/" not followed by "/" or "\"
// (both would make it protocol-relative in browsers), with no whitespace or
// backslashes anywhere.
const SITE_RELATIVE_PATH_PATTERN = /^\/(?![/\\])[^\s\\]*$/;

// Matches "mailto:" followed by one plain address (local@domain.tld), with no
// query string, whitespace, slashes or backslashes.
const MAILTO_URL_PATTERN = /^mailto:[^\s@/\\?]+@[^\s@/\\?]+\.[^\s@/\\?]+$/i;

export const absoluteHttpUrlSchema = (error: string) => {
  return z
    .url({ protocol: HTTP_PROTOCOL_PATTERN, error })
    .regex(ABSOLUTE_HTTP_URL_PATTERN, { error });
};

export const siteRelativePathSchema = (error: string) => {
  return z.string().regex(SITE_RELATIVE_PATH_PATTERN, { error });
};

export const mailtoUrlSchema = (error: string) => {
  return z.string().regex(MAILTO_URL_PATTERN, { error });
};
