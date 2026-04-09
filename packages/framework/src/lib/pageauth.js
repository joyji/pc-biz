import {rest} from "@amix/components"
import {cache} from '@amix/tools'
import axios from 'axios';

const syncGetPageAuth = async (pageCode) => {
	const reqURL = rest.getRequestURL(`/common/pageAuth/${pageCode}`)
	let data = ''
	try {
		const response = await axios.get(reqURL, {
			withCredentials: true,
			headers: {
				'X-SESSION-TOKEN': cache.getSessionId(),
				'Content-Type': 'application/json;charset=utf-8'
			},
		});

		data = response.data;
	} catch (error) {
		console.error(error);
	}
	return data;
}
export {
	syncGetPageAuth
}
