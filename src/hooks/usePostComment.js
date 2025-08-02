import { useState } from "react";
import useShowToast from "./useShowToast";
import useAuthStore from "../store/authStore";
import { arrayUnion, doc, updateDoc, collection, getDocs, query, where, getDoc } from "firebase/firestore";
import { firestore } from "../firebase/firebase";
import usePostStore from "../store/postStore";
import { createMentionNotification, createCommentNotification } from "../utils/notificationService";

const usePostComment = () => {
	const [isCommenting, setIsCommenting] = useState(false);
	const showToast = useShowToast();
	const authUser = useAuthStore((state) => state.user);
	const addComment = usePostStore((state) => state.addComment);

	const handlePostComment = async (postId, comment) => {
		if (isCommenting) return;
		if (!authUser) return showToast("Error", "You must be logged in to comment", "error");
		setIsCommenting(true);
		const newComment = {
			comment,
			createdAt: Date.now(),
			createdBy: authUser.uid,
			postId,
		};
		try {
			await updateDoc(doc(firestore, "posts", postId), {
				comments: arrayUnion(newComment),
			});
			addComment(postId, newComment);

			// --- NOTIFICACION AL DUEÑO DEL POST ---
			const postSnap = await getDoc(doc(firestore, "posts", postId));
			if (postSnap.exists()) {
				const postData = postSnap.data();
				if (postData.createdBy !== authUser.uid) {
					await createCommentNotification({
						toUid: postData.createdBy,
						fromUid: authUser.uid,
						fromUsername: authUser.username,
						postId,
						commentId: undefined,
						text: comment,
					});
				}
			}
			// --- FIN NOTIFICACION AL DUEÑO DEL POST ---

			// --- NOTIFICACIONES DE MENCIONES ---
			const mentionedUsernames = Array.from(new Set((comment.match(/@([a-zA-Z0-9_]+)/g) || []).map(m => m.slice(1))));
			if (mentionedUsernames.length > 0) {
				const q = query(collection(firestore, "users"), where("username", "in", mentionedUsernames));
				const querySnapshot = await getDocs(q);
				for (const docSnap of querySnapshot.docs) {
					const user = docSnap.data();
					if (user.uid !== authUser.uid) {
						await createMentionNotification({
							toUid: user.uid,
							fromUid: authUser.uid,
							fromUsername: authUser.username, // <--- username del que menciona
							postId,
							commentId: undefined,
							text: comment,
						});
					}
				}
			}
			// --- FIN NOTIFICACIONES ---
		} catch (error) {
			showToast("Error", error.message, "error");
		} finally {
			setIsCommenting(false);
		}
	};

	return { isCommenting, handlePostComment };
};

export default usePostComment;
