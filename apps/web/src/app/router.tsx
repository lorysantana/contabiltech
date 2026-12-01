import { createBrowserRouter } from 'react-router';
import { Placeholder } from './Placeholder';

/** Rotas do app. Por enquanto só a página inicial provisória. */
export const router = createBrowserRouter([{ path: '*', element: <Placeholder /> }]);
