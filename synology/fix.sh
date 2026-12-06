#!/usr/bin/env bash
cd /volume1/docker/apps
sudo docker compose up -d
[ $? -eq 0 ] && echo Successfully recovered. || echo Poop.
