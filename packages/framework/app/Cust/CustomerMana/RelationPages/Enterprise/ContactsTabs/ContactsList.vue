<template>
  <component :is='_renderContactsInfo'></component>
</template>

<script lang="jsx" setup>
import ContactsInfo from './ContactsInfo.vue'
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy
let insThis = {}

const props = defineProps({
  param: Object,
  contextPath: {
    type:String,
    default:'cust'
  },

})

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (voList) => {
  insThis.voList = voList
  if (props.param.readOnly) {
    insThis.voList.addButton([
      {
        selectBind: true,
        name: '查看详情',
        onClick: todetail
      }
    ])
  } else {
    //页面可编辑状态时，仅签约人标志和小程序查询权限可编辑。
    insThis.voList.setColumnsEditMode(['signatoryFlag', 'isMiniprogramAllowed']);
    insThis.voList.addButton([
      {
        type: 'primary',
        name: '新增',
        onClick: add
      },
      {
        selectBind: true,
        type: 'primary',
        name: '修改',
        onClick: updateRow
      },
      {
        selectBind: true,
        type: 'primary',
        name: '删除',
        onClick: handleDelete
      },
      {
        selectBind: true,
        name: '查看详情',
        onClick: todetail
      }
    ])
  }
}

const dataReady = (voList) => {
  insThis.voList = voList
};

//监听table值改变事件
const tableOnChange = (record, code) => {
  if('isMiniprogramAllowed' !== code){
    if (record.contactsStatus === 'Abandoned') {
    _this.$Message.error('废弃状态的联系人信息，不可修改或删除');
    return;
  }

  let signatoryFlagFlag = '';
  let signatoryFlagId = ''
  let hasSignatory = false
  insThis.voList.getData().forEach(row => {
    if (record.contactsId !== row.contactsId && row.signatoryFlag === 'Default') {
      signatoryFlagId = row.contactsId
      signatoryFlagFlag = row.name;
      hasSignatory = true
    }
  })

  if (signatoryFlagFlag && signatoryFlagFlag !== '' && record.signatoryFlag === 'Default') {
    let content = '该客户项下已经存在' + signatoryFlagFlag + '，是否需要将' + record.name + '更新为默认签约人'+'?'
    _this.$Modal.confirm({
      title: '确认',
      content: content,
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        insThis.voList.getData().forEach(row => {
          if (signatoryFlagId === row.contactsId) {
            row.signatoryFlag = 'Other'
          }
        })
        if ((record.signatoryFlag === 'Other' || record.signatoryFlag === 'Default') && !record.mobilePhone) {
            _this.$Message.error("签约人手机号不可为空！");
            tableRefresh()
          return;
        }
        insThis.voList.saveData().then((res) => {
          tableRefresh();
          _this.$Message.success('保存成功');
        }).catch(err => {
          console.log('err', JSON.stringify(err));
          _this.$Message.success('保存失败');
        })
      }
    });
  } else {
    insThis.voList.invoke('getSignatoryFlag', {contactsId:record.contactsId}).then((res) => {
      if(!hasSignatory && record.signatoryFlag !== 'Default' && res === 'Default'){
        _this.$Message.error('该客户项下必须有默认签约人，如需更换请直接勾选新的默认签约人');
        tableRefresh()
        return;
      }else{
        if ((record.signatoryFlag === 'Other' || record.signatoryFlag === 'Default') && !record.mobilePhone) {
          _this.$Message.error("签约人手机号不可为空！");
          tableRefresh()
          return;
        }
        insThis.voList.saveData().then((res) => {
          tableRefresh();
          _this.$Message.success('保存成功');
        }).catch(err => {
          console.log('err', JSON.stringify(err));
          _this.$Message.success('保存失败');
        })
      }
    }).catch(e=>{
      _this.$Message.error(e.message)
    })
    }
  }else if ('isMiniprogramAllowed' == code){
    let custCategory = props.param.getCustCategory&&props.param.getCustCategory();
    if(custCategory==undefined || custCategory === null) {
      insThis.voList.invoke('getCustCategory',{custId:props.param.custId}).then((res) => {
        custCategory =res;
      });
    }
      let mobile_a = ''
      let contactName = ''
      let checkMoblieAndMiniAllowed = ''
      insThis.voList.getData().forEach(row => {
        if(record.isMiniprogramAllowed == 'Y'){
          if (row.contactsStatus === 'Normal' && row.contactsId !== record.contactsId  && record.mobilePhone === row.mobilePhone  && row.isMiniprogramAllowed === 'Y') {
                  mobile_a = row.mobilePhone
                  contactName = row.name
                  checkMoblieAndMiniAllowed = 'Y'
                }
        }
      })
      if(checkMoblieAndMiniAllowed === 'Y' && custCategory && custCategory.match('cust_type.vndr')){
          let msg = '相同手机号的联系人只能有一个拥有小程序查询权限，请先取消'+contactName +'的小程序查询权限'
          _this.$Message.error(msg);
          tableRefresh();
          return;
        }else{
            insThis.voList.saveData().then((res) => {
            tableRefresh();
            _this.$Message.success('保存成功');
          }).catch(err => {
            console.log('err', JSON.stringify(err));
            _this.$Message.success('保存失败');
          })
        }

  }else{
      if ((record.signatoryFlag === 'Other' || record.signatoryFlag === 'Default') && !record.mobilePhone) {
          _this.$Message.error("签约人手机号不可为空！");
          tableRefresh()
          return;
      }
     insThis.voList.saveData().then((res) => {
       tableRefresh();
      _this.$Message.success('保存成功');
    }).catch(err => {
      console.log('err', JSON.stringify(err));
      _this.$Message.success('保存失败');
    })
  }
  
}

const tableRefresh = () => {
  props.param.customerChangeListRefresh &&props.param.customerChangeListRefresh()
  insThis.voList.refresh();
}

const todetail = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  if (selectedRows.length!=1) {
    _this.$Message.error('请选择一条信息');
    return;
  }
  _this.$openModal(<ContactsInfo
      param={{id: selectedRows[0].contactsId, relationId: null, readOnly: true}}
      contextPath={props.contextPath}/>, {
    title: '联系人详情',
    ...props,
    onOk: (modal, component) => {
    },
  })
}

const add = () => {
  _this.$openModal(<ContactsInfo param={{
    id: null,
    custId: props.param.custId,
    isAdd: 'Y',
    readOnly: props.param.readOnly,
    ownId: props.param.ownId
  }} contextPath={props.contextPath}/>, {
    title: '新增联系人',
    defaultButton: true,
    onOk: (modal, component) => {
      component.beforevalidate((err)=>{
        if(err){
          _this.$Message.warn('必输项未填写，请检查！')
          return ;
        }else{
                let isMainContactsFlag = '';
      let signatoryFlagFlag = '';
      let custCategory = props.param.getCustCategory&&props.param.getCustCategory();
      if(custCategory==undefined || custCategory === null) {
        insThis.voList.invoke('getCustCategory',{custId:props.param.custId}).then((res) => {
          custCategory =res;
        });
      }

      //手机号
      let mobile =component.getData().getValue('mobilePhone')
      //小程序查询权限
      let isMiniprogramAllowed =component.getData().getValue('isMiniprogramAllowed')
      let mobile_a = '';
      let contactName = '';
      let checkMoblieAndMiniAllowed = 'N'
      const create = [];
      insThis.voList.getData().forEach(row => {
        if (row.contactsStatus === 'Normal') {
          if (row.isMainContacts === 'Y') isMainContactsFlag = row.name;
          if (row.signatoryFlag === 'Default') signatoryFlagFlag = row.name;
          const a = row.createBy + row.relationshipContacts + row.idNo +row.name;
          create.push(a)
        }
        if('Y' === isMiniprogramAllowed  ){
            if (row.contactsStatus === 'Normal' && row.contactsId !== component.getData().getValue('contactsId')  && mobile === row.mobilePhone  && row.isMiniprogramAllowed === 'Y') {
              mobile_a = row.mobilePhone
              contactName = row.name
              checkMoblieAndMiniAllowed = 'Y'
            }
        }
      })
      if(checkMoblieAndMiniAllowed === 'Y' && custCategory && custCategory.match('cust_type.vndr')){
        let msg = '相同手机号的联系人只能有一个拥有小程序查询权限，请先取消'+contactName +'的小程序查询权限'
        _this.$Message.error(msg);
        return;
      }

      const b = _this.$cache.getUser().id + component.getData().getValue('relationshipContacts') + component.getData().getValue('idNo')+ component.getData().getValue('name');
      if (create.indexOf(b) !== -1) {
        _this.$Message.error('请勿重复录入');
        return;
      }

      let content1 = ''
      let content2 = ''
      let content3 = ''
      if (isMainContactsFlag && isMainContactsFlag !== '' && component.getData().getValue('isMainContacts') === 'Y') {
        content1 += isMainContactsFlag
        content2 += '主联系人'
        content3 = component.getData().getValue('name')
      }

      if (signatoryFlagFlag && signatoryFlagFlag !== '' && component.getData().getValue('signatoryFlag') === 'Default') {
        if (content1 === '') {
          content1 += signatoryFlagFlag
          content2 += '默认签约人'
          content3 = component.getData().getValue('name')
        } else {
          content1 += ('、' + signatoryFlagFlag)
          content2 += ('、默认签约人')
        }
      }

      let isNoHaved = false
      const idNo = component.getData().getValue('idNo');
      if (idNo && idNo !== '') {
        _this.$rest.get(`/custInfo/checkHavedIndCustomer/${idNo}`, null, null, props.contextPath).then(res => {
          if (res) isNoHaved = true
          if (content1 === '') {
            if (isNoHaved) {
              _this.$Modal.confirm({
                title: '确认',
                content: '是否需要为该自然人客户建档？',
                okText: '确定',
                cancelText: '取消',
                onOk: () => {
                  component.getData().setValue('toAddInd', 'Y')
                  nextTick(()=>{
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                })
                },
                onCancel: () => {
                  component.getData().setValue('toAddInd', 'N')
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                }
              })
            } else {
              component.addSave((errors, values) => {
                if (!errors) {
                  modal.close()
                  tableRefresh()
                }
              })
            }
          } else {
            let content = '该客户项下已经存在' + content2 + '，是否需要将' + content3 + '更新为' + content2+'?'
            _this.$Modal.confirm({
              title: '确认',
              content: content,
              okText: '确定',
              cancelText: '取消',
              onOk: () => {
                if (isNoHaved) {
                  _this.$Modal.confirm({
                    title: '确认',
                    content: '是否需要为该自然人客户建档？',
                    okText: '确定',
                    cancelText: '取消',
                    onOk: () => {
                      component.getData().setValue('toAddInd', 'Y')
                      nextTick(()=>{
                      component.addSave((errors, values) => {
                        if (!errors) {
                          modal.close()
                          tableRefresh()
                        }
                      })})
                    },
                    onCancel: () => {
                      component.getData().setValue('toAddInd', 'N')
                      component.addSave((errors, values) => {
                        if (!errors) {
                          modal.close()
                          tableRefresh()
                        }
                      })
                    }
                  })
                } else {
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                }
              },
              onCancel: () => {
              }
            });
          }
        })
      } else {
        if (content1 === '') {
          if (isNoHaved) {
            _this.$Modal.confirm({
              title: '确认',
              content: '是否需要为该自然人客户建档？',
              okText: '确定',
              cancelText: '取消',
              onOk: () => {
                component.getData().setValue('toAddInd', 'Y')
                nextTick(()=>{
                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              })
              },
              onCancel: () => {
                component.getData().setValue('toAddInd', 'N')
                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              }
            })
          } else {
            component.addSave((errors, values) => {
              if (!errors) {
                modal.close()
                tableRefresh()
              }
            })
          }
        } else {
          let content = '该客户项下已经存在' + content2 + '，是否需要将' + content3 + '更新为' + content2+'?'
          _this.$Modal.confirm({
            title: '确认',
            content: content,
            okText: '确定',
            cancelText: '取消',
            onOk: () => {
              if (isNoHaved) {
                _this.$Modal.confirm({
                  title: '确认',
                  content: '是否需要为该自然人客户建档？',
                  okText: '确定',
                  cancelText: '取消',
                  onOk: () => {
                    component.getData().setValue('toAddInd', 'Y')
                    nextTick(()=>{

                    component.addSave((errors, values) => {
                      if (!errors) {
                        modal.close()
                        tableRefresh()
                      }
                    })
                  })
                  },
                  onCancel: () => {
                    component.getData().setValue('toAddInd', 'N')
                    component.addSave((errors, values) => {
                      if (!errors) {
                        modal.close()
                        tableRefresh()
                      }
                    })
                  }
                })
              } else {
                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              }
            },
            onCancel: () => {
            }
          });
        }
      }
        }

      })
  }
  })
}

const updateRow = () => {
  const row = insThis.voList.getSelectedRow()
  if (!row) {
    _this.$Message.error('请选择一条信息');
    return;
  }
  if (row.contactsStatus === 'Abandoned') {
    _this.$Message.error('废弃状态的联系人信息，不可修改或删除');
    return;
  }

  _this.$openModal(<ContactsInfo
      param={{id: row.contactsId, custId: null, readOnly: props.param.readOnly}}
      contextPath={props.contextPath}/>, {
    title: '修改联系人',
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      let isMainContacts = '';
      let isRepayContacts = '';
      let isRecipient = '';
      let signatoryFlag = '';
      insThis.voList.getData().forEach(item => {
        if (item.contactsStatus === 'Normal') {
          if (item.isMainContacts === 'Y') isMainContacts = item.isMainContacts
          if (item.isRepayContacts === 'Y') isRepayContacts = item.isRepayContacts
          if (item.isRecipient === 'Y') isRecipient = item.isRecipient
          if (item.signatoryFlag === 'Default') signatoryFlag = item.signatoryFlag
        }
      })
      //手机号
      let mobile =component.getData().getValue('mobilePhone')
      //小程序查询权限
      let isMiniprogramAllowed =component.getData().getValue('isMiniprogramAllowed')
      let custCategory = props.param.getCustCategory&&props.param.getCustCategory();
      if(custCategory==undefined || custCategory === null) {
        insThis.voList.invoke('getCustCategory',{custId:props.param.custId}).then((res) => {
          custCategory =res;
        });
      }

      let isMainContacts_a = '';
      let isRepayContacts_a = '';
      let isRecipient_a = '';
      let signatoryFlag_a ='';
      let mobile_a = '';
      let contactName = '';
      let checkMoblieAndMiniAllowed = 'N'
      insThis.voList.getData().forEach(item => {
        if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.isMainContacts === 'Y') {
          isMainContacts_a = item.isMainContacts
        }
        if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.isRepayContacts === 'Y') {
          isRepayContacts_a = item.isRepayContacts
        }
        if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.isRecipient === 'Y') {
          isRecipient_a = item.isRecipient
        }
        if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.signatoryFlag === 'Default') {
          signatoryFlag_a = item.signatoryFlag
        }
        if('Y' === isMiniprogramAllowed  && custCategory && custCategory.match('cust_type.vndr')){
            if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId')  && mobile === item.mobilePhone  && item.isMiniprogramAllowed === 'Y') {
              mobile_a = item.mobilePhone
              contactName = item.name
              checkMoblieAndMiniAllowed = 'Y'
            }
        }
        
      })
      if(checkMoblieAndMiniAllowed === 'Y'){
        let msg = '相同手机号的联系人只能有一个拥有小程序查询权限，请先取消'+contactName +'的小程序查询权限'
        _this.$Message.error(msg);
        return;
      }
      if (isMainContacts_a === '' && component.getData().getValue('isMainContacts') === 'Y') {
        isMainContacts_a = 'Y'
      }
      if (isRepayContacts_a === '' && component.getData().getValue('isRepayContacts') === 'Y') {
        isRepayContacts_a = 'Y'
      }
      if (isRecipient_a === '' && component.getData().getValue('isRecipient') === 'Y') {
        isRecipient_a = 'Y'
      }
       if (signatoryFlag_a === '' && component.getData().getValue('signatoryFlag') === 'Default') {
        signatoryFlag_a = 'Y'
      }

      let arr = [];
      if (isMainContacts !== '' && isMainContacts_a === '') arr.push('主联系人')
      if (isRepayContacts !== '' && isRepayContacts_a === '') arr.push('还款联系人')
      if (isRecipient !== '' && isRecipient_a === '') arr.push('收件人')
      if (signatoryFlag !== '' && signatoryFlag_a === '') arr.push('默认签约人')

      if (arr.length > 0) {
        let content = '该客户项下必须有' + arr.join(',') + '，如需更换请直接勾选新的' + arr.join(',')
        _this.$Message.error(content);
        return;
      }

      let isMainContactsFlag = '';
      let signatoryFlagFlag = '';
      const create = [];
      insThis.voList.getData().forEach(row => {
        if (component.getData().getValue('contactsId') !== row.contactsId && row.contactsStatus === 'Normal') {
          if (row.isMainContacts === 'Y') isMainContactsFlag = row.name;
          if (row.signatoryFlag === 'Default') signatoryFlagFlag = row.name;
          const a = row.createBy + row.relationshipContacts + row.idNo + row.name;
          create.push(a)
        }
      })

      const b = component.getData().getValue('createBy') + component.getData().getValue('relationshipContacts') + component.getData().getValue('idNo') + component.getData().getValue('name');
      if (create.indexOf(b) !== -1 ) {
        _this.$Message.error('请勿重复录入');
        return;
      }

      let content1 = ''
      let content2 = ''
      let content3 = ''
      if (isMainContactsFlag && isMainContactsFlag !== '' && component.getData().getValue('isMainContacts') === 'Y') {
        content1 += isMainContactsFlag
        content2 += '主联系人'
        content3 = component.getData().getValue('name')
      }

      if (signatoryFlagFlag && signatoryFlagFlag !== '' && component.getData().getValue('signatoryFlag') === 'Default') {
        if (content1 === '') {
          content1 += signatoryFlagFlag
          content2 += '默认签约人'
          content3 = component.getData().getValue('name')
        } else {
          content1 += ('、' + signatoryFlagFlag)
          content2 += ('、默认签约人')
        }
      }

      let isNoHaved = false
      const idNo = component.getData().getValue('idNo');
      if (idNo && idNo !== '') {
        _this.$rest.get(`/custInfo/checkHavedIndCustomer/${idNo}`, null, null, props.contextPath).then(res => {
          if (res) isNoHaved = true
          if (content1 === '') {
            if (isNoHaved) {
              _this.$Modal.confirm({
                title: '确认',
                content: '是否需要为该自然人客户建档？',
                okText: '确定',
                cancelText: '取消',
                onOk: () => {
                  component.getData().setValue('toAddInd', 'Y')
                  nextTick(()=>{

                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                })
                },
                onCancel: () => {
                  component.getData().setValue('toAddInd', 'N')
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                }
              })
            } else {
              component.addSave((errors, values) => {
                if (!errors) {
                  modal.close()
                  tableRefresh()
                }
              })
            }
          } else {
            let content = '该客户项下已经存在' + content2 + '，是否需要将' + content3 + '更新为' + content2+'?'
            _this.$Modal.confirm({
              title: '确认',
              content: content,
              okText: '确定',
              cancelText: '取消',
              onOk: () => {
                if (isNoHaved) {
                  _this.$Modal.confirm({
                    title: '确认',
                    content: '是否需要为该自然人客户建档？',
                    okText: '确定',
                    cancelText: '取消',
                    onOk: () => {
                      component.getData().setValue('toAddInd', 'Y')
                      nextTick(()=>{

                      component.addSave((errors, values) => {
                        if (!errors) {
                          modal.close()
                          tableRefresh()
                        }
                      })
                    })
                    },
                    onCancel: () => {
                      component.getData().setValue('toAddInd', 'N')
                      component.addSave((errors, values) => {
                        if (!errors) {
                          modal.close()
                          tableRefresh()
                        }
                      })
                    }
                  })
                } else {
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                }
              },
              onCancel: () => {
                modal.close()
              }
            });
          }
        })
      } else {
        if (content1 === '') {
          if (isNoHaved) {
            _this.$Modal.confirm({
              title: '确认',
              content: '是否需要为该自然人客户建档？',
              okText: '确定',
              cancelText: '取消',
              onOk: () => {
                component.getData().setValue('toAddInd', 'Y')
                nextTick(()=>{

                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              })
              },
              onCancel: () => {
                component.getData().setValue('toAddInd', 'N')
                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              }
            })
          } else {
            component.addSave((errors, values) => {
              if (!errors) {
                modal.close()
                tableRefresh()
              }
            })
          }
        } else {
          let content = '该客户项下已经存在' + content2 + '，是否需要将' + content3 + '更新为' + content2+'?'
          _this.$Modal.confirm({
            title: '确认',
            content: content,
            okText: '确定',
            cancelText: '取消',
            onOk: () => {
              if (isNoHaved) {
                _this.$Modal.confirm({
                  title: '确认',
                  content: '是否需要为该自然人客户建档？',
                  okText: '确定',
                  cancelText: '取消',
                  onOk: () => {
                    component.getData().setValue('toAddInd', 'Y')
                    nextTick(()=>{

                    component.addSave((errors, values) => {
                      if (!errors) {
                        modal.close()
                        tableRefresh()
                      }
                    })
                  })
                  },
                  onCancel: () => {
                    component.getData().setValue('toAddInd', 'N')
                    component.addSave((errors, values) => {
                      if (!errors) {
                        modal.close()
                        tableRefresh()
                      }
                    })
                  }
                })
              } else {
                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              }
            },
            onCancel: () => {
              modal.close()
            }
          });
        }
      }
    },
  })
}

const handleDelete = () => {
  const rows = insThis.voList.getSelectedRows()
  if (rows[0].contactsStatus === 'Abandoned') {
    _this.$Message.error('废弃状态的联系人信息，不可修改或删除');
    return;
  }
  if (rows[0].ownid !== _this.$cache.getUser().id && rows[0].createBy !== _this.$cache.getUser().id) {
    _this.$Message.error('只能删除创建人/归属人为自己的联系人信息');
    return;
  }

  let isMainContacts = '';
  let isRepayContacts = '';
  let isRecipient = '';
  let signatoryFlag = ''
  insThis.voList.getData().forEach(item => {
    if (item.contactsStatus === 'Normal') {
      if (item.isMainContacts === 'Y') isMainContacts = item.isMainContacts
      if (item.isRepayContacts === 'Y') isRepayContacts = item.isRepayContacts
      if (item.isRecipient === 'Y') isRecipient = item.isRecipient
      if (item.signatoryFlag === 'Default') signatoryFlag = item.signatoryFlag

    }
  })

  let isMainContacts_a = '';
  let isRepayContacts_a = '';
  let isRecipient_a = '';
  let signatoryFlag_a ='';
  insThis.voList.getData().forEach(item => {
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.isMainContacts === 'Y') {
      isMainContacts_a = item.isMainContacts
    }
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.isRepayContacts === 'Y') {
      isRepayContacts_a = item.isRepayContacts
    }
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.isRecipient === 'Y') {
      isRecipient_a = item.isRecipient
    }
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.signatoryFlag === 'Default') {
      signatoryFlag_a = item.signatoryFlag
    }
  })

  let arr = [];
  if (isMainContacts !== '' && isMainContacts_a === '') arr.push('主联系人')
  if (isRepayContacts !== '' && isRepayContacts_a === '') arr.push('还款联系人')
  if (isRecipient !== '' && isRecipient_a === '') arr.push('收件人')
  if (signatoryFlag !== '' && signatoryFlag_a === '') arr.push('默认签约人')

  if (arr.length > 0) {
    let content = '该客户项下必须有' + arr.join(',') + '，如需更换请直接勾选新的' + arr.join(',')
    _this.$Message.error(content);
    return;
  }

  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除吗？删除后数据不可恢复！`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      rows[0].contactsStatus = 'Abandoned';
      insThis.voList.saveData(rows).then((res)=>{
              tableRefresh()
      });
    }
  });
}

const getSelectedRow = () => {
  return insThis.voList.getSelectedRow()
}

const _renderContactsInfo = () => {
  return (
      <DataTable
          dataFormId="cust-ContactsList_Enterprise"
          formReady={formReady}
          dataReady={dataReady}
          params={{custId: props.param.custId,isMainContact: props.param.isMainContact}}
          contextPath={props.contextPath}
          showPagination={false}
          pageSize={200}
          onChange={tableOnChange}
      />
  )
}
defineExpose({
  getSelectedRow
})
</script>
<style lang='less'>
</style>

