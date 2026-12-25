import '@fontsource/bowlby-one/latin-400.css';
import '@fontsource-variable/bricolage-grotesque';
import { createApp } from 'vue';
import App from './App.vue';
import Livro from './Livro.vue';
import './style.css';
createApp(location.pathname === '/livro' ? Livro : App).mount('#app');
