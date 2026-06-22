const ACCESS_TOKEN_KEY = '_accessToken'
const REFRESH_TOKEN_KEY = '_refreshToken'
const TOKEN_TTL = 300 // 5 minutes (in seconds)

/**
 * Helper to get token from localStorage and check expiry.
 * @param {string} key
 * @returns {string|null}
 */
const getTokenFromStorage = key => {
    if (typeof localStorage === 'undefined') return null
    const item = localStorage.getItem(key)
    if (!item) return null
    try {
        const { value, expiry } = JSON.parse(item)
        if (expiry && Date.now() > expiry) {
            localStorage.removeItem(key)
            return null
        }
        return value
    } catch {
        localStorage.removeItem(key)
        return null
    }
}

/**
 * Helper to set token in localStorage with expiry.
 * @param {string} key
 * @param {string} value
 * @param {number} ttl - Expiry as unix timestamp (seconds) or TTL in seconds
 * @param {boolean} isTimestamp - If true, ttl is a unix timestamp (seconds)
 */
const setTokenInStorage = (key, value, ttl, isTimestamp = true) => {
    if (typeof localStorage === 'undefined') return
    let expiry = null
    if (ttl) {
        expiry = isTimestamp
            ? ttl * 1000 // convert seconds to ms
            : Date.now() + ttl * 1000
    } else {
        expiry = Date.now() + TOKEN_TTL * 1000
    }
    localStorage.setItem(key, JSON.stringify({ value, expiry }))
}

/**
 * Get access token with optional key parameter
 * @param {string|null} key - Optional key for multiple token sets
 * @returns {string|null}
 */
export const getToken = (key = null) => {
    const tokenKey = key ? key : ACCESS_TOKEN_KEY
    return getTokenFromStorage(tokenKey)
}

/**
 * Get refresh token with optional key parameter
 * @param {string|null} key - Optional key for multiple token sets
 * @returns {string|null}
 */
export const getRefreshToken = (key = null) => {
    const tokenKey = key ? key : REFRESH_TOKEN_KEY
    return getTokenFromStorage(tokenKey)
}

/**
 * Set access token with optional key parameter
 * @param {string} token - The token value
 * @param {number} ttl - Expiry timestamp or TTL
 * @param {string|null} key - Optional key for multiple token sets
 */
export const setToken = (token, ttl, key = null) => {
    const tokenKey = key ? key : ACCESS_TOKEN_KEY
    setTokenInStorage(tokenKey, token, ttl || TOKEN_TTL, true)
}

/**
 * Set refresh token with optional key parameter
 * @param {string} token - The token value
 * @param {number} ttl - Expiry timestamp or TTL
 * @param {string|null} key - Optional key for multiple token sets
 */
export const setRefreshToken = (token, ttl, key = null) => {
    const tokenKey = key ? key : REFRESH_TOKEN_KEY
    setTokenInStorage(tokenKey, token, ttl || TOKEN_TTL, true)
}

/**
 * Remove access token with optional key parameter
 * @param {string|null} key - Optional key for multiple token sets
 */
export const removeToken = (key = null) => {
    if (typeof localStorage !== 'undefined') {
        const tokenKey = key ? key : ACCESS_TOKEN_KEY
        localStorage.removeItem(tokenKey)
    }
}

/**
 * Remove refresh token with optional key parameter
 * @param {string|null} key - Optional key for multiple token sets
 */
export const removeRefreshToken = (key = null) => {
    if (typeof localStorage !== 'undefined') {
        const tokenKey = key ? key : REFRESH_TOKEN_KEY
        localStorage.removeItem(tokenKey)
    }
}