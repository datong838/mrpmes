
void Button1Click(int param_1)

{
  undefined *puVar1;
  undefined4 *puVar2;
  undefined1 *puVar3;
  char cVar4;
  int *piVar5;
  undefined4 uVar6;
  int iVar7;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar8;
  undefined1 auStack_48 [16];
  undefined4 uStack_38;
  undefined1 auStack_34 [8];
  undefined *puStack_2c;
  undefined4 *puStack_28;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  
  puVar1 = PTR_DAT_00a7df00;
  puStack_1c = &stack0xfffffffc;
  iVar7 = 8;
  do {
    iVar7 = iVar7 + -1;
  } while (iVar7 != 0);
  puStack_20 = &UNK_008d1b56;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  puStack_28 = (undefined4 *)&UNK_008d1a0d;
  FUN_004becd8(*(undefined4 *)(*(int *)puVar1 + 0x2ec));
  puStack_28 = (undefined4 *)&UNK_008d1a22;
  (**(code **)(**(int **)(*(int *)puVar1 + 0x2ec) + 0x268))
            (*(int **)(*(int *)puVar1 + 0x2ec),*(undefined4 *)(*(int *)puVar1 + 0x58));
  puStack_28 = (undefined4 *)&UNK_008d1a2f;
  piVar5 = (int *)FUN_004dea50(*(undefined4 *)(*(int *)puVar1 + 0x2ec));
  puStack_28 = (undefined4 *)&UNK_008d1a34;
  (**(code **)(*piVar5 + 0x44))();
  puStack_28 = (undefined4 *)&UNK_008d1a41;
  piVar5 = (int *)FUN_004dea50(*(undefined4 *)(*(int *)puVar1 + 0x2ec));
  puStack_28 = (undefined4 *)&UNK_008d1a4b;
  (**(code **)(*piVar5 + 0x38))(piVar5,"select many=count(*) from clcgsqdnr where pfsl-yapsl>0");
  puStack_28 = (undefined4 *)&UNK_008d1a58;
  FUN_004beccc(*(undefined4 *)(*(int *)puVar1 + 0x2ec));
  puStack_28 = (undefined4 *)&UNK_008d1a6d;
  FUN_004bfd70(*(undefined4 *)(*(int *)puVar1 + 0x2ec),&UNK_008d1bac,&stack0xffffffec);
  puStack_28 = (undefined4 *)&UNK_008d1a75;
  cVar4 = FUN_00418b8c(&stack0xffffffec);
  if (cVar4 == '\0') {
    puStack_28 = (undefined4 *)&UNK_008d1a92;
    FUN_004bfd70(*(undefined4 *)(*(int *)puVar1 + 0x2ec),&UNK_008d1bac,&uStack_24);
    puStack_28 = &uStack_24;
    uVar8 = 1;
    puStack_2c = &UNK_008d1aa2;
    FUN_00405a64(auStack_34,0,1);
    puVar2 = puStack_28;
    puStack_28 = (undefined4 *)&UNK_008d1aab;
    FUN_00405b20(puVar2,auStack_34);
    if ((bool)uVar8) {
      puStack_28 = (undefined4 *)&UNK_008d1aba;
      FUN_004519a8(*(undefined4 *)(param_1 + 0x380),0);
    }
    else {
      puStack_28 = (undefined4 *)&UNK_008d1ac9;
      FUN_004519a8(*(undefined4 *)(param_1 + 0x380),1);
      puStack_28 = (undefined4 *)&UNK_008d1ade;
      FUN_004bfd70(*(undefined4 *)(*(int *)puVar1 + 0x2ec),&UNK_008d1bac,auStack_48);
      puStack_28 = (undefined4 *)&UNK_008d1ae6;
      uVar6 = FUN_00405a1c(auStack_48);
      puStack_28 = (undefined4 *)&UNK_008d1aee;
      FUN_00409b0c(uVar6,&uStack_38);
      puStack_28 = (undefined4 *)&UNK_008d1afb;
      FUN_00404b54(&uStack_38,&UNK_008d1bbc);
      puStack_28 = (undefined4 *)&UNK_008d1b09;
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x380),uStack_38);
    }
  }
  else {
    puStack_28 = (undefined4 *)&UNK_008d1b18;
    FUN_004519a8(*(undefined4 *)(param_1 + 0x380),0);
  }
  puStack_28 = (undefined4 *)&UNK_008d1b25;
  FUN_004becd8(*(undefined4 *)(*(int *)puVar1 + 0x2ec));
  puVar3 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &UNK_008d1b5d;
  puStack_20 = &UNK_008d1b3a;
  FUN_00405b6c(auStack_48,uStack_24,puVar3);
  puStack_20 = &UNK_008d1b42;
  FUN_00404894(&uStack_38);
  puStack_20 = &UNK_008d1b55;
  FUN_004054f4(auStack_34,PTR_DAT_00401148,3);
  return;
}

