# Статичний сайт Xendor Launcher на nginx.
# Інсталятори лежать у GitHub Releases (zip більший за 100 МБ, у git не влазить),
# тож під час збірки їх завантажуємо і звіряємо SHA-256.
FROM nginx:1.27-alpine
ARG REL=https://github.com/ivanchikyarchick/xendor-launcher-site/releases/download/v0.1.0
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html
RUN cd /usr/share/nginx/html \
 && rm -f Dockerfile nginx.conf .dockerignore .gitignore \
 && mkdir -p download && cd download \
 && wget -q "$REL/Xendor-Launcher-Setup-0.1.0.exe" "$REL/Xendor-Launcher-0.1.0-win.zip" \
 && echo "8688b3d921273db67310635e6ae2b9d6a97838463b7a5a49afa7c1e7fe5c0549  Xendor-Launcher-Setup-0.1.0.exe" | sha256sum -c - \
 && echo "0198123d573382936f0f9a9ce9e0ab08a900886b6da8592943638bdd156e3944  Xendor-Launcher-0.1.0-win.zip" | sha256sum -c - \
 && chmod -R a+rX /usr/share/nginx/html
EXPOSE 80
