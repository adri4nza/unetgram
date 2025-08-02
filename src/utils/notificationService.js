import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { firestore } from "../firebase/firebase";

export async function createMentionNotification({ toUid, fromUid, fromUsername, postId, commentId = null, text = "" }) {
  if (!toUid || !fromUid || !fromUsername || !postId) return;
  const notification = {
    type: "mention",
    toUid,
    fromUid,
    fromUsername, // username del que menciona
    postId,
    commentId: commentId || null,
    text,
    createdAt: serverTimestamp(),
    read: false,
  };
  // Puedes usar una subcolección por usuario para escalabilidad
  await addDoc(collection(firestore, `users/${toUid}/notifications`), notification);
}

export async function createCommentNotification({ toUid, fromUid, fromUsername, postId, commentId = null, text = "" }) {
  if (!toUid || !fromUid || !fromUsername || !postId) return;
  const notification = {
    type: "comment",
    toUid,
    fromUid,
    fromUsername,
    postId,
    commentId: commentId || null,
    text,
    createdAt: serverTimestamp(),
    read: false,
  };
  await addDoc(collection(firestore, `users/${toUid}/notifications`), notification);
}
