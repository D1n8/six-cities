import { configureStore } from '@reduxjs/toolkit';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { CITIES } from '../consts';
import { changeCity } from '../store/action';
import { selectCity } from '../store/offers/selectors';
import { reducer } from '../store/reducer';
import { useAppDispatch, useAppSelector } from './index';

describe('Типизированные хуки Redux', () => {
  function setup() {
    const store = configureStore({ reducer });
    const wrapper = ({ children }: { children?: ReactNode }) => <Provider store={store}>{children}</Provider>;
    return { store, wrapper };
  }

  it('Возвращает dispatch текущего хранилища и отправляет действие', () => {
    const { store, wrapper } = setup();
    const { result } = renderHook(() => useAppDispatch(), { wrapper });
    expect(result.current).toBe(store.dispatch);
    act(() => {
      result.current(changeCity(CITIES[3]));
    });
    expect(store.getState().offers.city).toEqual(CITIES[3]);
  });

  it('Возвращает выбранные данные и реагирует на изменение состояния', () => {
    const { store, wrapper } = setup();
    const { result } = renderHook(() => useAppSelector(selectCity), { wrapper });
    expect(result.current).toEqual(CITIES[0]);
    act(() => {
      store.dispatch(changeCity(CITIES[3]));
    });
    expect(result.current).toEqual(CITIES[3]);
  });
});
