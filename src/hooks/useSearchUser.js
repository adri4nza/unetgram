import { useState } from "react";
import useShowToast from "./useShowToast";
import { collection, getDocs, query } from "firebase/firestore";
import { firestore } from "../firebase/firebase";

const useSearchUser = () => {
	const [isLoading, setIsLoading] = useState(false);
	const [users, setUsers] = useState([]);
	const showToast = useShowToast();

	const getUserProfile = async (search) => {
		setIsLoading(true);
		setUsers([]);
		try {
			const q = query(collection(firestore, "users"));
			const querySnapshot = await getDocs(q);
			const filtered = querySnapshot.docs
				.map(doc => doc.data())
				.filter(user => user.username.toLowerCase().includes(search.toLowerCase()));
			if (filtered.length === 0) return showToast("Error", "User not found", "error");
			setUsers(filtered);
		} catch (error) {
			showToast("Error", error.message, "error");
			setUsers([]);
		} finally {
			setIsLoading(false);
		}
	};

	return { isLoading, getUserProfile, users, setUsers };
};

export default useSearchUser;
