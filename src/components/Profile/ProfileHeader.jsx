import { Avatar, AvatarGroup, Button, Flex, Text, VStack, useDisclosure } from "@chakra-ui/react";
import useUserProfileStore from "../../store/userProfileStore";
import useAuthStore from "../../store/authStore";
import EditProfile from "./EditProfile";
import useFollowUser from "../../hooks/useFollowUser";
import FollowButton from "../Common/FollowButton";

const ProfileHeader = ({ userProfile, onFollowersClick, onFollowingClick }) => {
	const authUser = useAuthStore((state) => state.user);
	const { isOpen, onOpen, onClose } = useDisclosure();
	const { isFollowing, isUpdating, handleFollowUser } = useFollowUser(userProfile?.uid);
	const visitingOwnProfileAndAuth = authUser && authUser.username === userProfile.username;
	const visitingAnotherProfileAndAuth = authUser && authUser.username !== userProfile.username;

	return (
		<Flex gap={{ base: 4, sm: 10 }} py={10} direction={{ base: "column", sm: "row" }}>
			<AvatarGroup size={{ base: "xl", md: "2xl" }} justifySelf={"center"} alignSelf={"flex-start"} mx={"auto"}>
				<Avatar src={userProfile.profilePicURL} alt='As a programmer logo' />
			</AvatarGroup>

			<VStack alignItems={"start"} gap={2} mx={"auto"} flex={1}>
				<Flex
					gap={4}
					direction={{ base: "column", sm: "row" }}
					justifyContent={{ base: "center", sm: "flex-start" }}
					alignItems={"center"}
					w={"full"}
				>
					<Text fontSize={{ base: "sm", md: "lg" }}>@{userProfile.username}</Text>
					{visitingOwnProfileAndAuth && (
						<Flex gap={4} alignItems={"center"} justifyContent={"center"}>
							<Button
								bg={"white"}
								color={"black"}
								_hover={{ bg: "whiteAlpha.800" }}
								size={{ base: "xs", md: "sm" }}
								onClick={onOpen}
							>
								Editar perfil
							</Button>
						</Flex>
					)}
					{visitingAnotherProfileAndAuth && (
						<Flex gap={4} alignItems={"center"} justifyContent={"center"}>
							<FollowButton
								targetUser={{ uid: userProfile.uid, username: userProfile.username }}
								isFollowing={isFollowing}
								onFollow={handleFollowUser}
								onUnfollow={handleFollowUser}
								isLoading={isUpdating}
								// Estilo azul para el botón en el perfil
								style={{
									backgroundColor: isFollowing ? "transparent" : "#3182ce",
									color: isFollowing ? "#3182ce" : "white",
								}}
							/>
						</Flex>
					)}
				</Flex>

				<Flex alignItems={"center"} gap={{ base: 2, sm: 4 }}>
					<Text fontSize={{ base: "xs", md: "sm" }}>
						<Text as='span' fontWeight={"bold"} mr={1}>
							{userProfile.posts.length}
						</Text>
						{userProfile.posts.length === 1 ? " publicacion" : " publicaciones"}
					</Text>
					<Text
						fontSize={{ base: "xs", md: "sm" }}
						cursor="pointer"
						color="blue.500"
						_hover={{ textDecoration: "underline" }}
						onClick={onFollowersClick}
					>
						<Text as='span' fontWeight={"bold"} mr={1}>
							{userProfile.followers.length}
						</Text>
						seguidores
					</Text>
					<Text
						fontSize={{ base: "xs", md: "sm" }}
						cursor="pointer"
						color="blue.500"
						_hover={{ textDecoration: "underline" }}
						onClick={onFollowingClick}
					>
						<Text as='span' fontWeight={"bold"} mr={1}>
							{userProfile.following.length}
						</Text>
						seguidos
					</Text>
				</Flex>
				<Flex alignItems={"center"} gap={4}>
					<Text fontSize={"sm"} fontWeight={"bold"}>
						{userProfile.fullName}
					</Text>
				</Flex>
				<Text fontSize={"sm"}>{userProfile.bio}</Text>
			</VStack>
			{isOpen && <EditProfile isOpen={isOpen} onClose={onClose} />}
		</Flex>
	);
};

export default ProfileHeader;
