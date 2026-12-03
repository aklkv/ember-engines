import { LinkTo } from '@ember/routing';
import LinkToExternal from 'ember-engines-runtime/components/link-to-external';
import SessionUser from '../components/session-user.gjs';

<template>
  <section data-test-comments>
    <h3>Comments engine</h3>
    <p data-test-comments-user><SessionUser /></p>
    <LinkToExternal @route="home" data-test-comments-home>Home</LinkToExternal>
    <LinkTo @route="home" data-test-comments-link-to-home>Home (LinkTo)</LinkTo>
  </section>
</template>
