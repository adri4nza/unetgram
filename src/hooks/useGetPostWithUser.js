import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { firestore } from "../firebase/firebase";

const useGetPostWithUser = (postId) => {
  const [post, setPost] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!postId) return;
      setIsLoading(true);
      try {
        const postSnap = await getDoc(doc(firestore, "posts", postId));
        if (postSnap.exists()) {
          const postData = { id: postSnap.id, ...postSnap.data() };
          setPost(postData);
          const userSnap = await getDoc(doc(firestore, "users", postData.createdBy));
          if (userSnap.exists()) {
            setUserProfile(userSnap.data());
          }
        }
      } catch (e) {
        setPost(null);
        setUserProfile(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [postId]);

  return { post, userProfile, isLoading };
};

export default useGetPostWithUser;
