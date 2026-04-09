<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param", 'readOnly']);
const _this = getCurrentInstance().proxy;

const role = ref('');
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue('collUserId', props.collUserId);
  _this.voinfo.setItemOnChange('alloCateType', (value) => alloCateTypeChange(value));
  _this.voinfo.setItemOnChange('roleId', (value) => roleIdChange(value));

  _this.voinfo.setItemOnChange('corpId', (value) => corpChange(value));
  _this.voinfo.setItemOnChange('alloType', (value) => alloChange(value));
  _this.voinfo.setItemOnChange('orgId', (value) => orgChange(value));
  let corpId = _this.voinfo.getValue('corpId');
  let orgId = _this.voinfo.getValue('orgId');
  let roleId = _this.voinfo.getValue('roleId');
  let alloCateType = _this.voinfo.getValue('alloCateType');
  if (alloCateType) {
    role.value = alloCateType;
  } else {
    role.value = '1';
  }
  if (corpId) {
    _this.$rest.get(`/collection/case/getCollOrg/${corpId}`, {}, null, 'after').then(results => {
      if (results.length > 0) {
        _this.voinfo.setItemDict('orgId', () => results.map((item) => {
          return {
            code: item.code,
            name: item.name
          };
        }));
      }
    });
  }
  if (orgId) {
    _this.$rest.get(`/collection/case/getCollSupervisor/${orgId}`, {}, null, 'after').then(results => {
      if (results.length > 0) {
        _this.voinfo.setItemDict('supervisorId', () => results.map((item) => {
          return {
            code: item.code,
            name: item.name
          };
        }));
      }
    });
    _this.$rest.get(`/collection/case/getAllCollPerson/${orgId}`, {}, null, 'after').then(results => {
      if (results.length > 0) {
        _this.voinfo.setItemDict('userId', () => results.map((item) => {
          return {
            code: item.code,
            name: item.name
          };
        }));
      }
    });
  }
  if (roleId) {
    _this.$rest.get(`/collection/company/getUsersByRoleId/${roleId}`, {}, null, 'after').then(results => {
      if (results.length > 0) {
        _this.voinfo.setItemDict('userId', () => results.map((item) => {
          return {
            code: item.code,
            name: item.name
          };
        }));
      }
    });
  }
  if (alloCateType) {
    if(alloCateType === '1') {
      _this.voinfo.setItemVisible("corpId", true);
      _this.voinfo.setItemVisible("orgId", true);
      _this.voinfo.setItemRequired('corpId', true);
      _this.voinfo.setItemVisible("supervisorId", true);
      _this.voinfo.setValueReadonly('alloType', false) // 设定只读
      _this.voinfo.setItemVisible("alloType", true);
      _this.voinfo.setItemVisible("roleId", false);
      _this.voinfo.setItemRequired('roleId', false)

    } else {
      // 隐藏催收公司，分配策略为指定，用户分配，部门主管分配隐藏
      _this.voinfo.setItemRequired('corpId', false);
      _this.voinfo.setItemVisible("corpId", false);
      _this.voinfo.setItemVisible("orgId", false);
      _this.voinfo.setItemVisible("supervisorId", false);
      _this.voinfo.setItemVisible("alloType", false);
      _this.voinfo.setValueReadonly('alloType',true) // 设定只读
      _this.voinfo.setItemVisible("roleId", true);
      _this.voinfo.setItemRequired('roleId', true)
    }
  }
};
const alloCateTypeChange = (value) => {
  debugger
  role.value = value;
  if(value === '1') {
    _this.voinfo.setItemVisible("corpId", true);
    _this.voinfo.setItemVisible("orgId", true);
    _this.voinfo.setItemRequired('corpId', true);
    _this.voinfo.setItemVisible("supervisorId", true);
    _this.voinfo.setValue('alloType', null);
    _this.voinfo.setValueReadonly('alloType', false) // 设定只读
    _this.voinfo.setItemVisible("alloType", true);
    _this.voinfo.setItemVisible("roleId", false);
    _this.voinfo.setItemRequired('roleId', false)
    _this.voinfo.setValue('roleId', null);
    _this.voinfo.setItemRequired('userId', false);
    _this.voinfo.setItemDict('userId', []);

  } else {
    // 隐藏催收公司，分配策略为指定，用户分配，部门主管分配隐藏
    _this.voinfo.setItemRequired('corpId', false);
    _this.voinfo.setItemVisible("corpId", false);
    _this.voinfo.setItemRequired('orgId', false);
    _this.voinfo.setItemVisible("orgId", false);
    _this.voinfo.setItemVisible("supervisorId", false);
    _this.voinfo.setValue('alloType', '2');
    _this.voinfo.setItemVisible("alloType", false);
    _this.voinfo.setValueReadonly('alloType',true) // 设定只读
    _this.voinfo.setItemVisible("roleId", true);
    _this.voinfo.setItemRequired('roleId', true)
    _this.voinfo.setValue('userId', null);
    _this.voinfo.setItemDict('userId', []);
  }
}



const roleIdChange = (value) => {
  _this.voinfo.setValue('userId', null);
  // 设定用户分配为角色下用户
  if (value) {
    _this.$rest.get(`/collection/company/getUsersByRoleId/${value}`, {}, null, 'after').then(results => {
      if (results.length > 0) {
        _this.voinfo.setItemDict('userId', () => results.map((item) => {
          return {
            code: item.code,
            name: item.name
          };
        }));
      }
    });
  }
}


const corpChange = (value) => {
  // 变化了，直接清空
  _this.voinfo.setValue('orgId', null);
  _this.voinfo.setItemDict('orgId', []);
  _this.voinfo.setValue('userId', null);
  _this.voinfo.setItemDict('userId', []);
  _this.voinfo.setValue('supervisorId', null);
  _this.voinfo.setItemDict('supervisorId', []);
  if (value) {
    _this.$rest.get(`/collection/case/getCollOrg/${value}`, {}, null, 'after').then(results => {
      if (results.length > 0) {
        _this.voinfo.setItemDict('orgId', () => results.map((item) => {
          return {
            code: item.code,
            name: item.name
          };
        }));
      }
    });
  }
}

const orgChange = (value) => {

    // 变化了就清空
    _this.voinfo.setValue('supervisorId', null);
    _this.voinfo.setItemDict('supervisorId', []);
    _this.voinfo.setValue('userId', null);
    _this.voinfo.setItemDict('userId', []);
    // 空值，不能调接口，一旦错误，就会影响后续操作
    if (value) {
      _this.$rest.get(`/collection/case/getCollSupervisor/${value}`, {}, null, 'after').then(results => {
        if (results.length > 0) {
          _this.voinfo.setItemDict('supervisorId', () => results.map((item) => {
            return {
              code: item.code,
              name: item.name
            };
          }));
        }
      });
      _this.$rest.get(`/collection/case/getAllCollPerson/${value}`, {}, null, 'after').then(results => {
        if (results.length > 0) {
          _this.voinfo.setItemDict('userId', () => results.map((item) => {
            return {
              code: item.code,
              name: item.name
            };
          }));
        }
      });
    }
}

const alloChange = (value) => {
  if (value === '2') {
    if (role.value === '1') {
      _this.voinfo.setItemRequired("orgId", true);
    }
    // _this.voinfo.setItemRequired("supervisorId", true); 2024-12-3 产品提示主管非必填，分配用户必填
    _this.voinfo.setItemRequired("userId", true);

  } else {
    _this.voinfo.setItemRequired("orgId", false);
    // _this.voinfo.setItemRequired("supervisorId", false);
    _this.voinfo.setItemRequired("userId", false);
  }
}

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      });
  });
};

const getData = () => {
  return _this.voinfo.getData();
};

const getVoinfo = () => {
  return _this.voinfo;
};




const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-ManualInfo"
        contextPath="after"
        reading={props.readOnly}
        params={{
          id: props.param.ObjectId
        }}
        formReady={formReady}
      />
    </div>
  );
};
defineExpose({ save,getData,getVoinfo });
</script>
