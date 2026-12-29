// Assemble the published pieces in order and verify the complete archive before saving.
for (const button of document.querySelectorAll('button[data-file][data-hash]')) {
  button.addEventListener('click', async () => {
    const {file, count, hash} = button.dataset;
    const status = document.getElementById('download-status');
    button.disabled = true;
    button.textContent = 'Loading…';
    status.textContent = '';
    try {
      const parts = await Promise.all(Array.from({length: Number(count)}, async (_, i) => {
        const response = await fetch('data/csi2/parts/' + file + '.' + String(i).padStart(2, '0'));
        if (!response.ok) throw new Error('Download failed');
        return response.arrayBuffer();
      }));
      const zip = new Blob(parts, {type: 'application/zip'});
      if (crypto.subtle) {
        const digest = await crypto.subtle.digest('SHA-256', await zip.arrayBuffer());
        const checksum = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
        if (checksum !== hash) throw new Error('Incomplete archive');
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(zip);
      link.download = file;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    } catch {
      status.textContent = 'Could not download ' + file + '. Please try again.';
    } finally {
      button.disabled = false;
      button.textContent = 'Download';
    }
  });
}
