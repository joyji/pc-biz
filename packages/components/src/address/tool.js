export const getValue = (value = '') => {
    try {
      value = JSON.parse(value);
      if (value.hasOwnProperty('nameAddress')) return value.detailAddress ? value.nameAddress + '，'+ value.detailAddress : value.nameAddress;
      return value.address
    } catch (err) {
      return value;
    }
  };

export const toJson = (value)=>{
  try{
    value = JSON.parse(value)
    return value
  }catch(e){
    return value
  }
}
export const flatArray = (arr)=>{
  let result = [];
  arr.forEach(element=>{
    if(element.children&&element.children.length>0){
      result.push({...element,children:undefined})
      result = result.concat(flatArray(element.children))
    }else{
      result.push(element)

    }
  })
  return result
}