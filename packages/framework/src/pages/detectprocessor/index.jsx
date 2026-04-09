import {Detector, openModal, Button, BreakLimits, Message} from "@amix/components";
import * as rest from "@amix/components/src/rest";
const cancelDetecotr = (modalRef) => {
  modalRef.close()
}
const confirmDetector = (modalRef,cb) => {
  let result = modalRef.getInstance().getResult();
  if(result){
    cb&&cb();
  }else{
    modalRef.close()

  }
}

const applyBreak = (modalRef,cb) => {
  // if(objectId==undefined||objectId==null||objectType==undefined||objectType==null){
  //   _this.$Message.error("关联流程ObjectId或ObjectType 为空！")
  // }
  // modalRef.close();

  let newBlocks=[];//保存 未通过且存在 允许突破限制项的blocks
  let unPassArr=modalRef.getInstance().getBlocks().filter(it=>!it.licit);//未通过的模块
  let breakLimitsModal = undefined;
  //遍历所有未通过的模块，然后过滤出所有允许突破限制的item

  let pass=true;
  unPassArr.forEach((block)=>{
    let unBreakItems=block.items.filter(it=>it.breakLimit!=='Y'&& it.licit!=true);//允许突破限制的item
    if(unBreakItems.length>0){
      pass=false;
      Message.error("存在不允许突破限制的不通过探测项，无法突破申请");
    }

    let newItems=block.items.filter(it=>it.breakLimit=='Y');//允许突破限制的item
    if(newItems.length>0){
      block.items=newItems;
      newBlocks.push(block)
    }
  })
  if(!pass){
    return;
  }
  rest.post(`/detector/initBreakInfo`, undefined, undefined, 'config').then((res) => {
   breakLimitsModal= openModal(
        <BreakLimits
            blocks={newBlocks}
            close={()=>breakLimitsModal.close()}
        />, {
          defaultButton: true,
          width:'1000px',
          title: langData.base.appframe.showCase.breakLimits,
          objectId:res.data,
          onOk:(modal, component, btn)=>{
            component.saveBreakApply((flag) => {
              if (flag) {
                cb && cb(flag.data);
                // modal.close()
              } else {
                btn.setLoading(false);
              }
            });
          },
         onCancel: (modal) => {
           rest.post(`/detector/deleteBreakInfo/${res.data}`, undefined, undefined, 'config').then((value) => {
            modal.close()
            //  cb && cb(null)
           }).catch((error) => {
             Message.error(error.message);
           });
         }
        }
    );

  }).catch((error) => {
    Message.error(error.message);
  });
}
const openDetector= (paramsObj,cb) =>{
  let done = false;
   
    // 更新按钮
    const updateBtn = (result, ...args) => {
      const breakLimit = args[args.length - 1];
    if (!done) {
      done = true;
      modalRef.btn.setFooterBtn(<div style={{display:'flex',width:'100%',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{fontSize:'16px',color:'rgba(0,0,0,0.9)',fontWeight:'400'}}>探测结果：{result?<span style={{color:'#00B42A'}}>通过</span>:<span style={{color:'#F53F3F'}}>不通过</span>}</div>
        <div>
      <Button type="back" onClick={()=>{cancelDetecotr(modalRef)}}>取消</Button>&nbsp;
      <Button type="primary" onClick={()=>{confirmDetector(modalRef,cb)}}>确定</Button>&nbsp;
   {/*<Button type="primary" onClick={()=>{applyBreak(modalRef,cb)}}>申请突破限制</Button>*/}
   {breakLimit === 'Y' && !result? <Button type="primary" onClick={()=>{applyBreak(modalRef,cb)}}>申请突破限制</Button>:null}

    </div>
      </div>)
    }
  }
  const modalRef = openModal(
      <Detector
          callback={(result, ...args) => updateBtn(result, ...args)}
          detectorButton={true}
          code={paramsObj.code}
          param={paramsObj.params}
          customEvent={paramsObj.customEvent}
          detcFilter={paramsObj.detcFilter}
      />, {
        defaultButton: false,
        // width: "50%",
        width:'1000px',
        title: langData.base.appframe.showCase.riskDetection,
        footer: [
          <Button
              key="detector"
              type="primary"
              disabled={true}
              loading={true}
          >{'检测中'}</Button>
        ]
      }
  );
  return modalRef
}
export { openDetector };
