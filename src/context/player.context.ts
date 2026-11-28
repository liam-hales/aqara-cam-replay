import { createContext } from 'react';
import { PlayerActions, PlayerState } from './types';

/**
 * Used to represent the player context which can be provided with a
 * value using `.Provider` and consumed using the `useContext` hook.
 *
 * _**WARNING:** This context does not store or hold any state_
 */
const PlayerContext = createContext<PlayerState & PlayerActions | undefined>(undefined);

export default PlayerContext;
