import App from '@/App';
import { StoreProvider } from '@/lib/store';

export default function Page() {
  return (
    <StoreProvider>
      <App />
    </StoreProvider>
  );
}
