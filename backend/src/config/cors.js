import { env } from './env.js'

export const corsOptions = {
    origin: env.CORS_ORIGIN,
};

const app = express();

app.use(cors(corsOptions));
app.use(express.json());
