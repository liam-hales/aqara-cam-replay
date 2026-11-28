import { useContext } from 'react';
import { PlayerContext } from '../context';
import { PlayerState, PlayerActions } from '../context/types';

/**
 * Used to access the `PlayerContext` value
 * provided by the `PlayerProvider`
 *
 * @returns The player context value
 */
const usePlayer = (): PlayerState & PlayerActions => {
  // Check if the context value exists, if not then this
  // hook is being used outside of it's provider
  const context = useContext(PlayerContext);
  if (context == null) {
    throw new Error('The "usePlayer" hook must be used within "PlayerProvider"');
  }

  return context;
};

export default usePlayer;
