import { BLOG_URL, BLOG_RELATED_URL } from '../apiurls/apiurls';

export async function getBlogs(category, id) {
  return await fetch(
    `${BLOG_URL}${category ? '?blog_category=' + category + '&' : '?'}${
      id ? 'id=' + id : ''
    }`,
    {
      method: 'GET',
    }
  );
}

export async function getRelatedBlogs(id) {
  return await fetch(`${BLOG_RELATED_URL}${id ? '?id=' + id : ''}`, {
    method: 'GET',
  });
}
