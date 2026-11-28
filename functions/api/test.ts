import { handleTest } from '../../src/lib/server/handlers';

export const onRequestPost = ({ request }: { request: Request }) => handleTest(request);
