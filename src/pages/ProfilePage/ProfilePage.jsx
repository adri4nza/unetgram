import { Box, Container, Flex, Link, Skeleton, SkeletonCircle, Text, VStack, Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody, Spinner } from "@chakra-ui/react";
import ProfileHeader from "../../components/Profile/ProfileHeader";
import ProfileTabs from "../../components/Profile/ProfileTabs";
import ProfilePosts from "../../components/Profile/ProfilePosts";
import useGetUserProfileByUsername from "../../hooks/useGetUserProfileByUsername";
import { useParams, Link as RouterLink } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import SuggestedUsers from "../../components/SuggestedUsers/SuggestedUsers";
import SuggestedUser from "../../components/SuggestedUsers/SuggestedUser";
import { getFirestore, doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import useUserProfileStore from "../../store/userProfileStore";

const ProfilePage = () => {
	const { username } = useParams();
	const { isLoading, userProfile } = useGetUserProfileByUsername(username);
	const authUser = useAuthStore((state) => state.user);
	const refreshAuthProfile = useUserProfileStore((state) => state.refreshProfile); // Debes tener este método en tu store
	const userProfileStoreProfile = useUserProfileStore((state) => state.userProfile);

	const userNotFound = !isLoading && !userProfile;
	if (userNotFound) return <UserNotFound />;

	const isOwnProfile = authUser && userProfile && authUser.username === userProfile.username;

	const [modalType, setModalType] = useState(null); // 'followers' | 'following' | null
	const [modalOpen, setModalOpen] = useState(false);

	const openFollowersModal = () => { setModalType('followers'); setModalOpen(true); };
	const openFollowingModal = () => { setModalType('following'); setModalOpen(true); };
	const closeModal = () => setModalOpen(false);

	const [loadingList, setLoadingList] = useState(false);
	const [userList, setUserList] = useState([]);

	useEffect(() => {
		async function fetchList() {
			if (!userProfile || !modalType || !modalOpen) return;
			setLoadingList(true);
			try {
				const db = getFirestore();
				const ids = userProfile[modalType] || [];
				if (ids.length === 0) { setUserList([]); setLoadingList(false); return; }

				// Firestore 'in' query limit is 10
				const batches = [];
				for (let i = 0; i < ids.length; i += 10) {
					const batchIds = ids.slice(i, i + 10);
					const q = query(collection(db, "users"), where("uid", "in", batchIds));
					batches.push(getDocs(q));
				}
				const results = await Promise.all(batches);
				const users = results.flatMap(snap => snap.docs.map(doc => doc.data()));
				setUserList(users);
			} catch (e) {
				setUserList([]);
			} finally {
				setLoadingList(false);
			}
		}
		fetchList();
	}, [modalType, modalOpen, userProfile]);

	// Refrescar perfil del usuario logueado tras follow/unfollow
	useEffect(() => {
		if (!modalOpen) return;
		const handleFollowUnfollow = async () => {
			// Escuchar cambios en el store global del usuario logueado
			if (authUser && (modalType === 'following' || modalType === 'followers')) {
				await refreshAuthProfile(authUser.username);
			}
		};
		document.addEventListener('follow-unfollow', handleFollowUnfollow);
		return () => document.removeEventListener('follow-unfollow', handleFollowUnfollow);
	}, [modalOpen, modalType, authUser, refreshAuthProfile]);

	// Usar el perfil actualizado del store si es el propio perfil
	const headerProfile = isOwnProfile && userProfileStoreProfile ? userProfileStoreProfile : userProfile;

	return (
		<Container maxW='container.lg' py={5}>
			<Flex py={10} px={4} pl={{ base: 4, md: 10 }} w={"full"} mx={"auto"} flexDirection={"column"}>
				{!isLoading && headerProfile && (
					<ProfileHeader
						userProfile={headerProfile}
						onFollowersClick={openFollowersModal}
						onFollowingClick={openFollowingModal}
					/>
				)}
				{isLoading && <ProfileHeaderSkeleton />}
			</Flex>
			{isOwnProfile && (
				<Box mt={0} pt={0}>
					<SuggestedUsers />
				</Box>
			)}
			<Flex
				px={{ base: 2, sm: 4 }}
				maxW={"full"}
				mx={"auto"}
				borderTop={"1px solid"}
				borderColor={"whiteAlpha.300"}
				direction={"column"}
			>
				<ProfileTabs />
				<ProfilePosts />
			</Flex>

			{/* MODAL DE SEGUIDORES/SEGUIDOS */}
			<Modal isOpen={modalOpen} onClose={closeModal} isCentered size="sm">
				<ModalOverlay />
				<ModalContent bg="card" borderRadius="lg">
					<ModalHeader>{modalType === 'followers' ? 'Seguidores' : 'Seguidos'}</ModalHeader>
					<ModalCloseButton />
					<ModalBody>
						{loadingList ? (
							<Spinner />
						) : userList.length === 0 ? (
							<Text color="gray.500">No hay usuarios.</Text>
						) : (
							<VStack spacing={3} align="stretch">
								{userList.map(user => (
									<SuggestedUser key={user.uid} user={user} onFollowUnfollow={() => {
										const event = new Event('follow-unfollow');
										document.dispatchEvent(event);
									}} />
								))}
							</VStack>
						)}
					</ModalBody>
				</ModalContent>
			</Modal>
		</Container>
	);
};

export default ProfilePage;

// skeleton for profile header
const ProfileHeaderSkeleton = () => {
	return (
		<Flex
			gap={{ base: 4, sm: 10 }}
			py={10}
			direction={{ base: "column", sm: "row" }}
			justifyContent={"center"}
			alignItems={"center"}
		>
			<SkeletonCircle size='24' />

			<VStack alignItems={{ base: "center", sm: "flex-start" }} gap={2} mx={"auto"} flex={1}>
				<Skeleton height='12px' width='150px' />
				<Skeleton height='12px' width='100px' />
			</VStack>
		</Flex>
	);
};

const UserNotFound = () => {
	return (
		<Flex flexDir='column' textAlign={"center"} mx={"auto"}>
			<Text fontSize={"2xl"}>User Not Found</Text>
			<Link as={RouterLink} to={"/"} color={"blue.500"} w={"max-content"} mx={"auto"}>
				Go home
			</Link>
		</Flex>
	);
};
