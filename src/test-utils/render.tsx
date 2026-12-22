import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import type { RootState } from '../store';
import { reducer } from '../store/reducer';
import { makeState } from './state';

export function renderWithProviders(component: ReactElement, state: RootState = makeState()) {
  const store = configureStore({ reducer, preloadedState: state });
  return render(
    <Provider store={store}>
      <MemoryRouter>{component}</MemoryRouter>
    </Provider>,
  );
}
