// Уменьшаем фото в браузере до 1200 px по большей стороне и сжимаем в JPEG,
// чтобы с телефона загружалось быстро, потом отправляем на сервер.
export async function uploadPhoto(file) {
  const bitmap = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const data = canvas.toDataURL('image/jpeg', 0.82);
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ data }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Не удалось загрузить фото');
  return json.url;
}
