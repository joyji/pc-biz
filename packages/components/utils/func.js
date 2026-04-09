export const compareObj = (obj1,obj2)=>{
	let diff = [];
	for (let key in obj1){
	  if(!(key in obj2)){
		diff.push(key)
	  }else if( typeof obj1[key] ==='object'&&typeof obj2[key] ==='object'){
		if( JSON.stringify(obj1[key])!==JSON.stringify(obj2[key])){
		  diff.push(key)
		}
		// undefined null 空字符串
	  }else if((obj1[key]==null||obj1[key]===undefined||obj1[key===''])&&(obj2[key]==null||obj2[key]===undefined||obj2[key]==='')){
	  }else if(obj1[key]!==obj2[key]){
		diff.push(key)
	  }
	}
	return diff
  }