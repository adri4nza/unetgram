import { useEffect, useState } from "react";
import useAuthStore from "../store/authStore";
import useUserProfileStore from "../store/userProfileStore";
import useShowToast from "./useShowToast";
import { firestore } from "../firebase/firebase";
import { arrayRemove, arrayUnion, doc, updateDoc, getDoc } from "firebase/firestore";
import { sendFollowNotification } from "../utils/emailService";

const useFollowUser = (userId) => {
	const [isUpdating, setIsUpdating] = useState(false);
	const [isFollowing, setIsFollowing] = useState(false);
	const authUser = useAuthStore((state) => state.user);
	const setAuthUser = useAuthStore((state) => state.setUser);
	const { userProfile, setUserProfile } = useUserProfileStore();
	const showToast = useShowToast();

	const handleFollowUser = async () => {
		setIsUpdating(true);
		try {
			const currentUserRef = doc(firestore, "users", authUser.uid);
			const userToFollowOrUnfollorRef = doc(firestore, "users", userId);
			await updateDoc(currentUserRef, {
				following: isFollowing ? arrayRemove(userId) : arrayUnion(userId),
			});

			await updateDoc(userToFollowOrUnfollorRef, {
				followers: isFollowing ? arrayRemove(authUser.uid) : arrayUnion(authUser.uid),
			});

			// Si el usuario está siguiendo (no está deshaciendo el seguimiento)
			if (false) { //todo QUITAR ESTO
				try {
					// Obtener los datos del usuario que está siendo seguido para obtener su correo electrónico
					const userToFollowDoc = await getDoc(userToFollowOrUnfollorRef);
					if (userToFollowDoc.exists()) {
						const userToFollowData = userToFollowDoc.data();
						
						console.log("Datos del usuario a seguir:", userToFollowData);
						
						// Verificar si el usuario tiene email y es válido
						if (userToFollowData.email && userToFollowData.email.includes('@')) {
							console.log(`Intentando enviar notificación a ${userToFollowData.email}`);
							
							// Enviar notificación de correo electrónico
							const emailResult = await sendFollowNotification(
								userToFollowData.email,
								authUser.fullName || authUser.username,
								authUser.username
							);
							
							if (emailResult.success) {
								showToast("Éxito", "Se ha enviado una notificación al usuario", "success");
								console.log(`Notificación de seguimiento enviada a ${userToFollowData.email}`);
							} else {
								console.error("Error al enviar notificación:", emailResult.error);
							}
						} else {
							console.warn("El usuario no tiene un correo electrónico válido", userToFollowData);
						}
					}
				} catch (emailError) {
					console.error("Error al procesar notificación de correo:", emailError);
					// No lanzamos el error para que no interrumpa el flujo principal de seguimiento
				}
			}

			if (isFollowing) {
				// unfollow
				setAuthUser({
					...authUser,
					following: authUser.following.filter((uid) => uid !== userId),
				});

				// Si el perfil en el store es el usuario objetivo, actualiza followers
				if (userProfile && userProfile.uid === userId) {
					setUserProfile({
						...userProfile,
						followers: userProfile.followers.filter((uid) => uid !== authUser.uid),
					});
				}
				// Si el perfil en el store es el usuario logueado, actualiza following
				if (userProfile && userProfile.uid === authUser.uid) {
					setUserProfile({
						...userProfile,
						following: userProfile.following.filter((uid) => uid !== userId),
					});
				}

				localStorage.setItem(
					"user-info",
					JSON.stringify({
						...authUser,
						following: authUser.following.filter((uid) => uid !== userId),
					})
				);
				setIsFollowing(false);
			} else {
				// follow
				setAuthUser({
					...authUser,
					following: [...authUser.following, userId],
				});

				// Si el perfil en el store es el usuario objetivo, actualiza followers
				if (userProfile && userProfile.uid === userId) {
					setUserProfile({
						...userProfile,
						followers: [...userProfile.followers, authUser.uid],
					});
				}
				// Si el perfil en el store es el usuario logueado, actualiza following
				if (userProfile && userProfile.uid === authUser.uid) {
					setUserProfile({
						...userProfile,
						following: [...userProfile.following, userId],
					});
				}

				localStorage.setItem(
					"user-info",
					JSON.stringify({
						...authUser,
						following: [...authUser.following, userId],
					})
				);
				setIsFollowing(true);
			}
		} catch (error) {
			showToast("Error", error.message, "error");
		} finally {
			setIsUpdating(false);
		}
	};

	useEffect(() => {
		if (authUser) {
			const isFollowing = authUser.following.includes(userId);
			setIsFollowing(isFollowing);
		}
	}, [authUser, userId]);

	return { isUpdating, isFollowing, handleFollowUser };
};

export default useFollowUser;
