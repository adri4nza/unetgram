import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { firestore } from "../firebase/firebase";

/**
 * Crea una notificación genérica en Firestore para un usuario.
 * @param {Object} params
 * @param {string} params.toUid - UID del usuario que recibirá la notificación
 * @param {string} params.type - Tipo de notificación ("comment", "mention", "follow", etc)
 * @param {string} params.fromUid - UID del usuario que genera la notificación
 * @param {string} params.fromUsername - Username del usuario que genera la notificación
 * @param {string} [params.postId] - ID del post relacionado
 * @param {string} [params.commentId] - ID del comentario relacionado
 * @param {string} [params.text] - Texto del comentario o mensaje
 */
export async function createNotification({ toUid, type, fromUid, fromUsername, postId = null, commentId = null, text = "" }) {
  if (!toUid || !type || !fromUid || !fromUsername) return;
  // postId solo es obligatorio para comment/mention, no para follow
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
