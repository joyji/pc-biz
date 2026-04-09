<template>
    <a-form :label-col="labelCol" label-align="left" :wrapper-col="wrapperCol" style="padding: 12px 20px 0px 20px">      
      <a-form-item label="省市区">
        <a-cascader
        v-model:value="modelRef.code"
        :options="props.options"
        :showSearch="true"
        placeholder="请选择省市区"
        :allowClear="true"
        :fieldNames="{label:'name',value:'code'}"
        :getPopupContainer="getPopupContainer"
        ></a-cascader>
      </a-form-item>
      <a-form-item label="详细地址">
        <text-area 
          style="max-height: 500px;" 
          v-model:value="modelRef.detailAddress"
          :showCount="true"
          :placeholder="'请输入详细地址'"
          :customLength="300"
        ></text-area>
      </a-form-item>
     
      <a-form-item label="粘贴并识别">
        <text-area 
          style="max-height: 500px;background-color: #eee;" 
          v-model:value="modelRef.inputAddress"
          :showCount="true"
          :placeholder="'粘贴整段文字，自动识别地址'"
          :customLength="300"
          @change="recAddress"
        ></text-area>
      </a-form-item>

    </a-form>
</template>
  <script setup>
  import { reactive, toRaw } from 'vue';
  import { Form } from 'ant-design-vue';
  import { TextArea } from '@amix/components';
  const useForm = Form.useForm;
  const labelCol = {
    span: 6,
  };
  const wrapperCol = {
    span: 18,
  };
  const props = defineProps({
    code:Array,
    detailAddress:String,//详细地址
    options:Array
  })
  console.log(props);
  const modelRef = reactive({
    code: props.code,    
    inputAddress:'',//用户粘贴进来的地址
    detailAddress:props.detailAddress
  });
  const rulesRef = reactive({
   
  });
  const { resetFields, validate, validateInfos } = useForm(modelRef, rulesRef, {
    onValidate: (...args) => {},
  });
  const getPopupContainer = (triggerNode) => {
    return document.body;
  }

  //特殊省名替换
  const replaceSpecialProvince=(input)=>{
    let specailProvinceNames=[
      {name:'新疆',output: '新疆维吾尔自治区'},
      {name:'宁夏',output: '宁夏回族自治区'},
      {name:'广西',output: '广西壮族自治区'},
      {name:'香港',output: '香港特别行政区'},
      {name:'澳门',output: '澳门特别行政区'},
      {name:'台湾',output:'台湾省'}]
      let list=specailProvinceNames.filter(it=>input.startsWith(it.name) && !input.includes(it.output));
      if(list && list.length==1){
        input=input.replace(list[0].name,list[0].output);
      }
      return input;
  }

  //地址识别
  const recognizeAddress = () => {
    modelRef.code=[];
    modelRef.detailAddress='';

    const input =replaceSpecialProvince(modelRef.inputAddress);
    
    let codes = [];
    let nameAddress = [];
    let detailAddress = input;

    for (const province of props.options) {
      //匹配一级：省或直辖市：比如山西省、北京市
      if (input.includes(province.name)) {
        codes.push(province.code);
        nameAddress.push(province.name);
        detailAddress = detailAddress.replace(province.name, '');

        if (province.children) {
          //匹配二级：市或市辖区（如：太原市、市辖区）比如：山西省-太原市、北京市-市辖区
          for (const city of province.children) {     
            //用户输入的文本包含了二级的名字(如：太原市) 
            if (input.includes(city.name)) {
              //放入二级名字和code
              codes.push(city.code);
              nameAddress.push(city.name);
              detailAddress = detailAddress.replace(city.name, '');

              if (city.children) {
                for (const district of city.children) {
                  //匹配三级的名字
                  if (input.includes(district.name)) {
                    codes.push(district.code);
                    nameAddress.push(district.name);
                    detailAddress = detailAddress.replace(district.name, '');
                    break;
                  }
                }
              }
              break;
            }
            //用户输入的文本不包含二级的名字(如：市辖区)
            else{
              if (city.children) {
                for (const district of city.children) {
                  //匹配三级的名字
                  if (input.includes(district.name)) {
                    //把用户省略掉的二级名字和code加回来
                    codes.push(city.code);
                    nameAddress.push(city.name);

                    //三级的名字
                    codes.push(district.code);
                    nameAddress.push(district.name);
                    detailAddress = detailAddress.replace(district.name, '');
                    break;
                  }
                }
              }
            }           
          }
        }
        break;
      }
      else{//用户直接从二级市开始输入，需要根据二级市找到一级的省或直辖市
        if (province.children) {
            //匹配二级：市或市辖区（如：太原市、市辖区）比如：山西省-太原市、北京市-市辖区
          for (const city of province.children) {     
            //用户输入的文本包含了二级的名字(如：太原市)           
              if (input.startsWith(city.name)) {
                //把用户省略掉的省/直辖市的名字和code加回来
                codes.push(province.code);
                nameAddress.push(province.name);

                //放入二级名字和code
                codes.push(city.code);
                nameAddress.push(city.name);
                detailAddress = detailAddress.replace(city.name, '');

                if (city.children) {
                  for (const district of city.children) {
                    //匹配三级的名字
                    if (input.includes(district.name)) {
                      codes.push(district.code);
                      nameAddress.push(district.name);
                      detailAddress = detailAddress.replace(district.name, '');
                      
                      modelRef.code=codes;
                      modelRef.detailAddress=detailAddress.trim();                    
                      break;
                    }
                  }
              }
            } 
          }
        }
      }
    }

    modelRef.code=codes;
    modelRef.detailAddress=detailAddress.trim();

    console.log('codes:', modelRef.code);
    console.log('detailAddress:', modelRef.detailAddress);
  };

  

  const recAddress=()=>{
    recognizeAddress(); 
  }

  const onSubmit = () => {
    return toRaw(modelRef)
  };
  defineExpose({
    onSubmit
  })
  </script>