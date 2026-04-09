import {
  defineComponent,
} from 'vue';

export default defineComponent({
  name: 'AButton',
  setup(props, { slots, attrs, emit, expose }) {

    return () => {
      return (
          <button>
            {slots.default?.()}
          </button>
      )
    };
  },
});
