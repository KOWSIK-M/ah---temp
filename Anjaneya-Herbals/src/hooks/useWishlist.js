import { useEffect, useState } from 'react';
import { wishlistApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

/* One shared wishlist store for every product card: fetched once per
   session, toggles update all hearts showing that product. */
let likedIds = new Set();
let loadedFor = null;
let loading = null;
const listeners = new Set();

function emit() {
  listeners.forEach((fn) => fn(new Set(likedIds)));
}

async function load(userKey) {
  if (loadedFor === userKey) return;
  if (loading) return loading;
  loading = wishlistApi.getAll()
    .then((items) => {
      likedIds = new Set((items || []).map((item) => String(item.id)));
      loadedFor = userKey;
      emit();
    })
    .catch(() => { loadedFor = userKey; })
    .finally(() => { loading = null; });
  return loading;
}

export function useWishlist() {
  const { user, isAuthenticated } = useAuth();
  const [ids, setIds] = useState(() => new Set(likedIds));

  useEffect(() => {
    const fn = (next) => setIds(next);
    listeners.add(fn);
    if (isAuthenticated) load(user?.email || 'user');
    else { likedIds = new Set(); loadedFor = null; setIds(new Set()); }
    return () => listeners.delete(fn);
  }, [isAuthenticated, user?.email]);

  const toggle = async (productId) => {
    const key = String(productId);
    const wasLiked = likedIds.has(key);
    if (wasLiked) likedIds.delete(key); else likedIds.add(key);
    emit();
    try {
      if (wasLiked) await wishlistApi.remove(productId);
      else await wishlistApi.add(productId);
      return !wasLiked;
    } catch (error) {
      if (wasLiked) likedIds.add(key); else likedIds.delete(key);
      emit();
      throw error;
    }
  };

  return { likedIds: ids, toggle };
}
