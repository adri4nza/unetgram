import { useEffect, useState, useCallback } from "react";
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, getDocs, where, doc, getDoc } from "firebase/firestore";
import { firestore } from "../firebase/firebase";
import useAuthStore from "../store/authStore";
import useShowToast from "./useShowToast";

const useComments = (postId) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState(null);
  const authUser = useAuthStore((state) => state.user);
  const showToast = useShowToast();

  useEffect(() => {
    if (!postId) return;
    setLoading(true);
    const q = query(
      collection(firestore, "posts", postId, "comments"),
      orderBy("createdAt", "asc")
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setComments(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [postId]);

  const addComment = useCallback(
    async (text) => {
      if (!authUser) {
        showToast("Error", "Debes iniciar sesión para comentar", "error");
        return;
      }
      setIsAdding(true);
      setError(null);
      try {
        // 1. Agregar el comentario
        await addDoc(collection(firestore, "posts", postId, "comments"), {
          comment: text,
          createdBy: authUser.uid,
          createdAt: serverTimestamp(),
          postId,
        });

        // 2. Notificar al autor del post si no es el mismo que comenta
        // Obtener el autor del post de forma eficiente
        const postDocRef = doc(firestore, "posts", postId);
        const postDocSnap = await getDoc(postDocRef);
        let postAuthorUid = null;
        if (postDocSnap.exists()) {
          postAuthorUid = postDocSnap.data().createdBy;
        }
        // Si el autor existe y no es el mismo que comenta, notificar
        if (postAuthorUid && postAuthorUid !== authUser.uid) {
          await addDoc(collection(firestore, "users", postAuthorUid, "notifications"), {
            type: "comment",
            fromUid: authUser.uid,
            fromUsername: authUser.username,
            postId,
            createdAt: serverTimestamp(),
            text,
          });
        }

        // 3. Detectar menciones en el texto
        const mentionRegex = /@([a-zA-Z0-9_]+)/g;
        const mentionedUsernames = Array.from(text.matchAll(mentionRegex)).map((m) => m[1]);
        if (mentionedUsernames.length > 0) {
          // 4. Buscar usuarios mencionados en la colección 'users'
          const usersRef = collection(firestore, "users");
          const q = where("username", "in", mentionedUsernames.slice(0, 10));
          const usersSnap = await getDocs(query(usersRef, q));
          const mentionedUsers = usersSnap.docs.map((doc) => ({ uid: doc.id, ...doc.data() }));
          // 5. Crear notificación para cada usuario mencionado (evitar notificar al propio autor)
          for (const user of mentionedUsers) {
            if (user.uid === authUser.uid) continue;
            await addDoc(collection(firestore, "users", user.uid, "notifications"), {
              type: "mention",
              fromUid: authUser.uid,
              fromUsername: authUser.username,
              postId,
              createdAt: serverTimestamp(),
              text,
            });
          }
        }
      } catch (err) {
        setError(err.message);
        showToast("Error", err.message, "error");
      } finally {
        setIsAdding(false);
      }
    },
    [authUser, postId, showToast]
  );

  return { comments, loading, addComment, isAdding, error };
};

export default useComments;
