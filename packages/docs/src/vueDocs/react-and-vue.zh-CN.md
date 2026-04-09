# 和React版本的区别

## 技术栈区别
Amix Vue版本采用 [Vue3](https://cn.vuejs.org/) 版本组合式APi， 充分利用了 Vue.js 的特性和生态系统，
和React版本的区别如下：

## 组件定义方式

* React：使用*.js、*.jsx定义组件
* Vue：使用 *.vue 作为文件扩展名定义单文件组件

Vue版本采用了Vue3组合式API风格来定义组件，同时使用了大家习惯使用的React的JSX语法。页面分为三部分：

* template： 只定义render函数动态渲染组件，UI代码写在render函数中；
* script：编写组件的逻辑部分，包括生命周期钩子函数、事件处理函数等；
* style：编写组件的样式部分，使用less语法，scoped属性来实现局部样式，使用@import可以引入外部样式；

```javascript
<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>


const _this = getCurrentInstance().proxy;

const props = defineProps({})
  
const IndividualCustomerRef = ref(null)

const state = reactive({})

onMounted(() => {
})
  
const formReady = (voList) => {
	console.log(IndividualCustomerRef.value.setColumnTemplate)
}

const dataReady = (voList) => {

}
const render = () => {
  return (
	<DataTable
      ref={IndividualCustomerRef}
      dataFormId="customer-IndividualCustomerList"
      formReady={formReady}
      dataReady={dataReady}
    />
  )
}
</script>

<style lang="less">
</style>
```

## 生命周期

* React：React 使用类组件的生命周期钩子函数来管理组件的生命周期。常见的生命周期包括 componentDidMount、componentDidUpdate、componentWillUnmount 等。

* Vue3：在 Vue3 中，使用 Composition API 来管理组件的生命周期。你可以在 setup 函数中使用 onMounted、onUpdated、onUnmounted 等函数来处理组件的生命周期。

例如：

```javascript
import { onMounted, onUpdated, onUnmounted } from 'vue';

onMounted(() => {
	// 处理在组件挂载后需要立即执行的逻辑，如发起数据请求、注册事件监听器、初始化第三方库等操作
})

onUpdated(() => {
	// 当组件的响应式数据发生变化，并触发重新渲染后，onUpdated 函数会被调用，执行与数据更新有关的操作、DOM 操作等
});

onUnmounted(() => {
	// 处理在组件卸载时需要清理或取消的逻辑，执行清理工作、取消事件监听、取消异步请求等
});
```

## props定义

在 Vue3中使用 defineProps 函数来声明组件需要接收的属性，这些属性也可以被父组件传递给子组件。

在 Vue3 中，props 的定义方式更加严格，并且对于属性类型和默认值的校验也更加严格。这也使得你在开发过程中更容易发现错误并及时修复。

未定义的props属性子组件无法获取

```javascript
import { defineProps } from 'vue';

const props = defineProps({
	type: {
		type: String,   // 数据类型
		default: 'get', // 默认值
        required: true  // 是否必填
	}
})

onMounted(() => {
	console.log(props.type)
})
```

## 响应式变量定义及监听

* React: 通过this.state定义，通过this.setState修改

```javascript
constructor(props) {
	super(props);
	this.state = {
		loading: false
	}
}

onClick = () =>{
	this.setState({
        loading: true,
	})
};
```

* Vue: 支持多种方式定义响应式变量
```javascript
const state = reactive({ loading: false })

onClick = () =>{
	state.loading = true
};
```

* ref()

接受一个内部值，返回一个响应式的、可更改的 ref 对象，此对象只有一个指向其内部值的属性 .value
```javascript
const count = ref(0)
console.log(count.value) // 0

count.value = 1
console.log(count.value) // 1
```

* reactive()

返回一个对象的响应式代理

```javascript
const obj = reactive({ count: 0 })
obj.count++
```

* computed()

接受一个 getter 函数，返回一个只读的响应式 ref 对象
```javascript
const count = ref(1)
const plusOne = computed(() => count.value + 1)

console.log(plusOne.value) // 2

plusOne.value++ // 错误
```

* wacth

侦听一个 ref：
```javascript
const state = reactive({ count: 0 })
watch(
  () => state.count,
  (count, prevCount) => {
    /* ... */
  }
)
```

当侦听多个来源时，回调函数接受两个数组，分别对应来源数组中的新值和旧值：
```javascript
watch([fooRef, barRef], ([foo, bar], [prevFoo, prevBar]) => {
  /* ... */
})
```

## 对外暴露方法

* React: 父组件通过ref可以访问子组件任意方法和变量
* Vue：使用setup语法的组件是默认关闭的，即通过模板引用或者 $parent 链获取到的组件的公开实例，不会暴露任何变量和方法。

可以通过 defineExpose 编译器宏来显式指定在 script setup 组件中要暴露出去的属性

如下所示，详情组件需要暴露保存方法doctTypeSave供父组件调用：

```javascript
// 保存操作
const doctTypeSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.app.investcontract.saveFailed);
    } else {
      const {refresh} = props;
      refresh && refresh();
    }
    cb(err, values);
  });
}


defineExpose({
  doctTypeSave
})

```


## this的使用

* React

使用 this.props 来访问组件的属性，使用 this.state、this.setState 来访问组件的状态，方法间调用 this.xxx

* Vue：

Vue3 的 setup() 函数使用了基于函数的组件 API，无需使用 this 来访问组件的属性和方法

如果需要访问全局属性或者向_this添加变量时，使用useBase或者getCurrentInstance().proxy来获取

```javascript


const _this = getCurrentInstance().proxy;

或者

const _this = getCurrentInstance().proxy;
```

## ReactDom.createPortal改成使用Vue的Teleport实现

* React
```jsx
const dom = document.getElementById(`${_this.id}-treeDetail`);
  return <div>
    {dom && ReactDom.createPortal(<div style={{
      display: props.readonly ? 'none' : 'flex'
    }}>
      <Button onClick={openCompareInfo} size="default" style={{
        display: _this.custDataSourceThis === '1' ? 'inline' : 'none'
      }}>{langData.base.app.customer.importBaseCustInfo}</Button>
      <Button onClick={tempSaveInfo} size="default" style={{
        marginLeft: '5px',
        display: state.tempBtn
      }}>暂存</Button>
      <Button onClick={saveInfo} type='success' icon='Icon-Table-Details-Nomal' size="default" style={{
        marginLeft: '5px'
      }}>{langData.base.appframe.common.save}</Button>
    </div>, dom)}
  </div>
```
* Vue
```jsx
const dom = document.getElementById(`${_this.id}-treeDetail`);
  return <div>
    {dom && <Teleport to={`#${_this.id}-treeDetail`}>
      <div style={{
        display: props.readonly ? 'none' : 'flex'
      }}>
        <Button onClick={openCompareInfo} size="default" style={{
          display: _this.custDataSourceThis === '1' ? 'inline' : 'none'
        }}>{langData.base.app.customer.importBaseCustInfo}</Button>
        <Button onClick={tempSaveInfo} size="default" style={{
          marginLeft: '5px',
          display: state.tempBtn
        }}>暂存</Button>
        <Button onClick={saveInfo} type='success' icon='Icon-Table-Details-Nomal' size="default" style={{
          marginLeft: '5px'
        }}>{langData.base.appframe.common.save}</Button>
      </div>
    </Teleport>
    }
  </div>
```




