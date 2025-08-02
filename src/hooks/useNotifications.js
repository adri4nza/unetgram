import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { firestore } from "../firebase/firebase";
import useAuthStore from "../store/authStore";

const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const authUser = useAuthStore((state) => state.user);

  useEffect(() => {
    if (!authUser) return;
    const fetchNotifications = async () => {
      setIsLoading(true);
      try {
        const q = query(
          collection(firestore, `users/${authUser.uid}/notifications`),
          orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        setNotifications(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        setNotifications([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchNotifications();
  }, [authUser]);

  return { notifications, isLoading };
};

export default useNotifications;
