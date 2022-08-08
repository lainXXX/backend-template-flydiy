## 注意事项
```
目前模板工程，大家在feature/6.0.1上面进行修改（但不要修改.gitlab-ci.yml.ejs和deployment-dev.yaml.ejs文件），
改完你想发到环境就把代码合并到相应的feature/6.0.1-{env}分支，然后在相应环境的分支上进行打标签，注意标签带环境标识，
例如：1.4.1-beta-test 、1.4.1-beta-dev、1.4.1-beta-prod

一定要确认你有没有修改到.gitlab-ci.yml.ejs和deployment-dev.yaml.ejs

这个由于现在部署还没梳理导致。但暂时不影响研发。

```
