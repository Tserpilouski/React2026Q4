import { createContext, type Dispatch } from 'react';
import type { SavedLocation } from '../types';
import type { LocationsAction } from './locationsReducer';

export const LocationsContext = createContext<SavedLocation[] | null>(null);
export const LocationsDispatchContext = createContext<Dispatch<LocationsAction> | null>(null);
