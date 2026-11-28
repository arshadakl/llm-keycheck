import { handleModels } from '../../src/lib/server/handlers';

export const onRequestPost = ({ request }: { request: Request }) => handleModels(request);
