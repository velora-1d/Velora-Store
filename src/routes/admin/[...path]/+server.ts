import { redirect } from '@sveltejs/kit';

export function GET({ url }) {
  const newPath = url.pathname.replace(/^\/admin(?=\/|$)/, '/nawawi-dev');
  throw redirect(308, `${newPath}${url.search}`);
}
