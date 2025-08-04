import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { firestore } from "../firebase/firebase";
import useAuthStore from "../store/authStore";

const useGetFollowingUsers = () => {
  const [followingUsers, setFollowingUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const authUser = useAuthStore((state) => state.user);

  useEffect(() => {
    const fetchFollowing = async () => {
      setIsLoading(true);
      if (!authUser || !authUser.following || authUser.following.length === 0) {
        setFollowingUsers([]);
        setIsLoading(false);
        return;
      }
      try {
        const usersRef = collection(firestore, "users");
        const batches = [];
        for (let i = 0; i < authUser.following.length; i += 10) {
          const batch = authUser.following.slice(i, i + 10);
          batches.push(batch);
        }
        let users = [];
        for (const batch of batches) {
          const q = query(usersRef, where("uid", "in", batch));
          const snapshot = await getDocs(q);
          users = users.concat(snapshot.docs.map(doc => doc.data()));
        }
        setFollowingUsers(users);
      } catch (e) {
        setFollowingUsers([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFollowing();
  }, [authUser]);

  return { followingUsers, isLoading };
};

export default useGetFollowingUsers;
