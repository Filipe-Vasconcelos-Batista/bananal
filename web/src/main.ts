import '@fontsource/bowlby-one/latin-400.css';
import '@fontsource-variable/bricolage-grotesque';
import { createApp } from 'vue';
import App from './App.vue';
import Casa from './Casa.vue';
import Gazeta from './Gazeta.vue';
import Livro from './Livro.vue';
import './style.css';
createApp(location.pathname === '/casa' ? Casa : location.pathname === '/livro' ? Livro : location.pathname === '/gazeta' ? Gazeta : App).mount('#app');
