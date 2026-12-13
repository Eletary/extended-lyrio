export function requestJson(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    GM_xmlhttpRequest({
      method: 'GET',
      url,
      anonymous: true,
      timeout: 10000,
      onload(response) {
        if (response.status < 200 || response.status >= 300) {
          reject(new Error(`Request failed: ${response.status}`));
          return;
        }
        try {
          resolve(JSON.parse(response.responseText));
        } catch {
          reject(new Error('Invalid JSON response'));
        }
      },
      onerror: () => reject(new Error('Network request failed')),
      ontimeout: () => reject(new Error('Network request timed out')),
      onabort: () => reject(new Error('Network request aborted')),
    });
  });
}
