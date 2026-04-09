
//格式化签署方式

/**
 * 
 * @param {String} onlinesigning Y/N 线上、线下
 * @param {Array} onlineSigningDic 字典
 * @param {boolean} isEnable Y/N,默认启用Y
 * @returns 
 */
const useFmtOnlineSigning=(onlinesigning,onlineSigningDic,isEnable)=>{
  isEnable=isEnable?isEnable:'Y';//默认启用Y
  let disabledStr=isEnable=='N'?'disabled':'';

  let OptionItems=[];  
  onlineSigningDic.forEach(item => {
    let selected='';
    if(item.code==onlinesigning){
      selected='selected';
    }
    let opt=`<option value='${item.code}' key='${item.code}' ${selected} >${item.name}</option>`;
    OptionItems.push(opt);
  });
  
    OptionItems=OptionItems.join('')
    let vhtml=`<select ${disabledStr} key='${onlinesigning}' style='width:100px;'>${OptionItems}</select>`
    return vhtml 
}
 

//签署进度格式化：进度条+数值%
const fmtSignProgress = (progress,onlinesigning) => {
    if (onlinesigning == "Y") {
      let widthVal = progress * 100;
      if (widthVal > 0) {
        widthVal = widthVal.toFixed(0);
      }
      widthVal = widthVal + "%";
      let html = 
        `<div class="process_box">
          <span class="all">
            <span class="sel" style='width: `+widthVal+`'></span>
          </span>
          <span>`+widthVal+`</span>
        </div>`;    
      return html;
    } else {
      return "";
    }
};

/**
 * 格式化签约状态
 * @param {*} signstatus 签约状态原始值
 * @param {*} onlinesigning 签约方式Y/N
 * @param {*} signStatusName 签约状态中文值
 * @returns 
 */
const useFmtSignStatus = (signstatus,onlinesigning,signStatusName) => {
    if (onlinesigning != "Y") {
        return "";
    }
    let cssClass = "unSign";
    switch (signstatus) {
      case "CANCELED"://已撤销
      case "RECALLING"://撤销中
        cssClass = "undo";
        break;
      case "INIT"://初始化
      // case "未签约":
      case "FAILED"://推送失败
        cssClass = "unSign";
        break;
      case "SIGNING"://签约中
        cssClass = "signing";
        break;
      case "SIGN_COMPLETE"://已签约
        cssClass = "signed";
        break;
      default:
        cssClass = "";
        break;
    }
    let statusHtml = `<span class='spnStatus ${cssClass}'>${signStatusName}</span>`;
   return statusHtml
}
  
  /**
   * 初始化签署方概览,包含状态
   * @param {*} signAsOrgin  原始格式:  角色A:用户A:状态A,角色B:用户B:状态B .状态值是 Y(COMPLETE/INVALIDED):已签约/已撤销  要打勾的，N(DRAFT WAITING SIGNING INVALIDING) 不打勾
   * @param {*} onlinesigning 签约状态Y/N
   * @param {*} splitStr 分隔符，默认英文逗号
   * @returns 
   */
  const useFmtSignAsStatus = (signAsOrgin, onlinesigning,splitStr) => {
    splitStr=splitStr?splitStr:';';
    let outputSignAs = "";
    // if (onlinesigning != "Y") {
    //   //线下,签署方概览为空
    //   return "";
    // }
    if (signAsOrgin) {
      let signAsArr = signAsOrgin.split(splitStr);
      if (signAsArr) {
        for (let i = 0; i < signAsArr.length; i++) {
          let curInfoArr=signAsArr[i].split(':');
          let curRoleName=curInfoArr[0];//角色名
          let curUserName=curInfoArr[1]||'--';//签约主体
          let curSignStatus=curInfoArr[2];//签署状态
          outputSignAs += '<div class="row">';
          //已签约 和  已撤销 状态时，设置为打勾状态
          let state = curSignStatus == "Y"? "stateY": "stateN";
          let stateTxt= curSignStatus == "Y"? '已签约':'待签约';
          // 签署方式=线上：展示所有相关方+签署标识（主要用于区分是否签署）, 签署方式=线下：展示所有相关方
          if (onlinesigning == "Y") {
            outputSignAs += `<span class='${state}' title='${stateTxt}'></span>`;
          }

          let stateLabel=useGetStateLabel(curRoleName);//根据角色名字，获取首字 及其 颜色

          outputSignAs +=
             stateLabel +
            '<span style="font-size: 0;">' +
            curRoleName.substr(1, curRoleName.length) +
            "</span>" +
            curUserName; 
          outputSignAs += "</div>";
        }
        return outputSignAs
      }
    } else {
      return "";
    }
  };

  /**
   * 格式化签约人
   * @param {*} sigerNameOrigin 签约人原始值,格式:  角色A:用户A,角色B:用户B:状态B 
   * @param {*} onlinesigning 签约方式：Y/N
   * @param {*} splitStr 分隔符，默认英文逗号
   * @returns 
   */
  const useFmtSignerName = (sigerNameOrigin, onlinesigning,splitStr) => {
    splitStr=splitStr?splitStr:';';
    let outputSignAs = "";
    // if (onlinesigning != "Y") {
    //   //线下,签署人不做格式化
    //   return "";
    // }
    if (sigerNameOrigin) {
      let signAsArr = sigerNameOrigin.split(splitStr);
      if (signAsArr) { 
        for (let i = 0; i < signAsArr.length; i++) {
          let curInfoArr=signAsArr[i].split(':');
          let curRoleName=curInfoArr[0];//角色名
          let curUserName=curInfoArr[1] || '--';//签约主体
          outputSignAs += '<div class="row">';

          let stateLabel=useGetStateLabel(curRoleName);//根据角色名字，获取首字 及其 颜色

          outputSignAs +=
             stateLabel +
            '<span style="font-size: 0;">' +
            curRoleName.substr(1, curRoleName.length) +
            "</span>" +
            curUserName; 
          outputSignAs += "</div>";
        }
        return outputSignAs
      }
    } else {
      return "";
    }
  };

  /**
   * 格式化签约手机号
   * @param {*} sigerPhoneOrigin 原始值：角色A:手机号A,角色B:手机号B
   * @param {*} onlinesigning 签约方式：Y/N
   * @param {*} splitStr 分隔符，默认英文逗号
   * @param {*} isDesen 手机号是否脱敏，默认Y（Y：脱敏，N：不脱敏）
   * @returns 
   */
  const useFmtSignerPhone = (sigerPhoneOrigin, onlinesigning,splitStr,isDesen) => {
    splitStr=splitStr?splitStr:';';
    isDesen=isDesen?isDesen:'Y';//没有传值的时候，默认Y
    let outputSignAs = "";
    // if (onlinesigning != "Y") {
    //   //线下,签署人不做格式化
    //   return sigerPhoneOrigin;
    // }
    if (sigerPhoneOrigin) {
      let signAsArr = sigerPhoneOrigin.split(splitStr);
      if (signAsArr) { 
        for (let i = 0; i < signAsArr.length; i++) {
          let curInfoArr=signAsArr[i].split(':');
          let curRoleName=curInfoArr[0];//角色名
          let curUserPhone=curInfoArr[1]||'--';;
          if(curUserPhone.length==11){
           curUserPhone=isDesen=='Y'?(curUserPhone.substr(0,3)+"****"+curUserPhone.substr(7,4)): curUserPhone;//签约手机号
          }
          outputSignAs += '<div class="row">';

          let stateLabel=useGetStateLabel(curRoleName);//根据角色名字，获取首字 及其 颜色

          outputSignAs +=
             stateLabel +
            '<span style="font-size: 0;">' +
            curRoleName.substr(1, curRoleName.length) +
            "</span>" +
            curUserPhone; 
          outputSignAs += "</div>";
        }
        return outputSignAs
      }
    } else {
      return "";
    }
  };


  
  //根据角色名字，获取首字 及其 颜色
  const useGetStateLabel = (curRoleName) => {
    let color=getBgColorByRole(curRoleName);//根据角色名字，获取color
    let firstWord=curRoleName.substr(0, 1);
    let stateLabel=`<span class='spnRole ${color}'>${firstWord}</span>`;
    return stateLabel;
  };
  
  const getBgColorByRole = (roleName) => {
    switch (roleName) {
      case "承租人":
        return "bg1";
      case "出租人":
        return "bg2";
      case "供应商":
        return "bg3";
      case "其他":
        return "bg4";
      default:
        return "bg4";
    }
  };

  

export {useFmtOnlineSigning, fmtSignProgress ,useFmtSignAsStatus,useFmtSignerName,useFmtSignerPhone,useFmtSignStatus,useGetStateLabel}
