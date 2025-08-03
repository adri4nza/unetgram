import { useEffect, useState } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { firestore } from "../firebase/firebase";
import useAuthStore from "../store/authStore";

const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const authUser = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!authUser) return;
    setIsLoading(true);
    // No usar orderBy para incluir notificaciones con createdAt null
    const q = query(collection(firestore, `users/${authUser.uid}/notifications`));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        // Ordenar manualmente: primero por createdAt descendente, luego por id
        const notifs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        notifs.sort((a, b) => {
          const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return bTime - aTime;
        });
        setNotifications(notifs);
        setIsLoading(false);
      },
      () => setIsLoading(false)
    );
    return () => unsubscribe();
  }, [authUser]);

  return { notifications, isLoading };
};

export default useNotifications;
