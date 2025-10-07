import OpengraphImage from 'components/opengraph-image';
import { adapterFactory } from 'src/application/services/adapter-factory';

export default async function Image({
  params
}: {
  params: { collection: string };
}) {
  const catalog = adapterFactory.getCatalogAdapter();
  const collection = await catalog.getCollection(params.collection);
  const title = collection?.seo?.title || collection?.title;

  return await OpengraphImage({ title });
}
