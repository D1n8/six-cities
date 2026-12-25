import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { reducer } from '../store/reducer';
import { makeState } from './state';

export function createApiStore(state = makeState()) {
  const api = axios.create();
  const adapter = new MockAdapter(api);
  const store = configureStore({
    reducer,
    preloadedState: state,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }),
  });
  return { store, adapter };
}

export function renderWithApi(component: ReactElement, environment: ReturnType<typeof createApiStore>, path = '/') {
  return render(
    <Provider store={environment.store}>
      <MemoryRouter initialEntries={[path]}>{component}</MemoryRouter>
    </Provider>,
  );
}

export function pendingResponse() {
  let resolve!: (response: [number, unknown]) => void;
  const response = new Promise<[number, unknown]>((complete) => {
    resolve = complete;
  });
  return { response, resolve };
}
