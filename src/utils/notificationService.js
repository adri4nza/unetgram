import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { firestore } from "../firebase/firebase";

export async function createNotification({ toUid, type, fromUid, fromUsername, postId = null, commentId = null, text = "" }) {
  if (!toUid || !type || !fromUid || !fromUsername) return;
  const notification = {
    type,
    toUid,
    fromUid,
    fromUsername,
    postId: postId || null,
    commentId: commentId || null,
    text,
    createdAt: serverTimestamp(),
    read: false,
  };
  await addDoc(collection(firestore, `users/${toUid}/notifications`), notification);
}

export async function createMentionNotification(params) {
  await createNotification({ ...params, type: "mention" });
}

export async function createCommentNotification(params) {
  await createNotification({ ...params, type: "comment" });
}

export async function createFollowNotification(params) {
  await createNotification({ ...params, type: "follow" });
}

export async function createLikeNotification(params) {
  await createNotification({ ...params, type: "like" });
}
