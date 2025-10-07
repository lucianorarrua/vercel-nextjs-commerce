import OpengraphImage from 'components/opengraph-image';
import { adapterFactory } from 'src/application/services/adapter-factory';

export default async function Image({ params }: { params: { page: string } }) {
  const catalog = adapterFactory.getCatalogAdapter();
  const page = await catalog.getPage(params.page);
  const title = page.seo?.title || page.title;

  return await OpengraphImage({ title });
}
