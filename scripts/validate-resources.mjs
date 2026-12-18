import { validateLectureReleaseDirectory } from './teaching-resource-policy.mjs';
import {resolve} from "node:path";
await validateLectureReleaseDirectory(resolve("public/resources/mathematical-modeling-lecture-materials"),{allowManagedReceipt:true});
console.log("Resource manifest verified");
