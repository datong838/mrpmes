
void BitBtn1Click(int param_1)

{
  char *pcVar1;
  undefined1 *puVar2;
  undefined4 uVar3;
  int iVar4;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  undefined1 auStack_54 [16];
  undefined4 uStack_44;
  undefined4 uStack_40;
  undefined *puStack_3c;
  undefined *puStack_38;
  undefined *puStack_34;
  undefined *puStack_30;
  char *pcStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined1 *puStack_c;
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  iVar4 = 10;
  do {
    uStack_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_20 = &UNK_0099ff23;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  puStack_28 = &UNK_0099fc16;
  FUN_004dd1a4(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x114),0);
  puStack_28 = &UNK_0099fc28;
  FUN_004becd8(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x114));
  puStack_28 = &UNK_0099fc47;
  (**(code **)(**(int **)(*(int *)PTR_DAT_00a7df00 + 0x114) + 0x268))
            (*(int **)(*(int *)PTR_DAT_00a7df00 + 0x114),
             *(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x58));
  puStack_28 = &UNK_0099fc5b;
  FUN_004dc880(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x114),1);
  puStack_28 = &UNK_0099fc68;
  FUN_0040492c(&puStack_c,"select distinct pubkhxx.khjc,pubkhxx.khdm,pubkhxx.xsy,pubygxx.ygxm ");
  puStack_28 = &UNK_0099fc75;
  FUN_00404b54(&puStack_c,"  from ( pubkhxx left join pubygxx on pubkhxx.xsy=pubygxx.ygdm )");
  puStack_28 = &UNK_0099fc82;
  FUN_00404b54(&puStack_c,"  where pubygxx.ygxm is not null ");
  puStack_28 = &UNK_0099fc8d;
  FUN_0048f358(*(undefined4 *)(param_1 + 0x314));
  puStack_28 = &UNK_0099fc92;
  iVar4 = func_0x0048d4d4();
  if (iVar4 < 1) {
    puStack_28 = &UNK_0099fd14;
    FUN_00404b54(&puStack_c," order by pubkhxx.xsy");
  }
  else {
    puStack_28 = &stack0xfffffff0;
    pcStack_2c = &UNK_0099fca8;
    FUN_00451a88(*(undefined4 *)(param_1 + 0x32c),&stack0xffffffec);
    pcStack_2c = &UNK_0099fcb5;
    iVar4 = FUN_00404e88(&UNK_009a0000,unaff_ESI);
    pcStack_2c = (char *)(iVar4 + -2);
    puStack_30 = &UNK_0099fcc7;
    FUN_00451a88(*(undefined4 *)(param_1 + 0x32c),&stack0xffffffe8);
    pcVar1 = pcStack_2c;
    pcStack_2c = &UNK_0099fcd5;
    FUN_00404da4(unaff_EDI,2,pcVar1);
    puStack_28 = puStack_c;
    pcStack_2c = " and pubygxx.ygdm=";
    puStack_30 = &UNK_0099fce8;
    FUN_004096bc(unaff_EBX,&puStack_1c);
    puStack_30 = puStack_1c;
    puStack_34 = &UNK_0099fcf8;
    FUN_00404c0c(&puStack_c,3);
    puStack_28 = &UNK_0099fd05;
    FUN_00404b54(&puStack_c," order by pubkhxx.khjc");
  }
  puStack_28 = &UNK_0099fd1f;
  FUN_00405134(&puStack_20,puStack_c);
  puStack_28 = &UNK_0099fd34;
  FUN_004dc7d8(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x114),puStack_20);
  puStack_28 = &UNK_0099fd46;
  FUN_004beccc(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x114));
  puStack_28 = &UNK_0099fd58;
  FUN_004c1310(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x114));
  puStack_28 = &UNK_0099fd69;
  iVar4 = FUN_0048dd2c(*(undefined4 *)(*(int *)(param_1 + 0x318) + 0x26c));
  if (0 < iVar4) {
    puStack_28 = &UNK_0099fd7e;
    FUN_0048dd64(*(undefined4 *)(*(int *)(param_1 + 0x318) + 0x26c));
  }
  puStack_28 = &UNK_0099fd96;
  uStack_8 = FUN_0048de10(*(undefined4 *)(*(int *)(param_1 + 0x318) + 0x26c),0,&UNK_009a0068);
  puStack_28 = &UNK_0099fda6;
  FUN_0048cd28(uStack_8,6);
  puStack_28 = &UNK_0099fdb3;
  FUN_0048cd80(uStack_8,6);
  puStack_28 = &UNK_0099fdc8;
  iVar4 = (**(code **)(**(int **)(*(int *)PTR_DAT_00a7df00 + 0x114) + 0x14c))();
  if (0 < iVar4) {
    do {
      puStack_28 = (undefined1 *)0x0;
      pcStack_2c = "[";
      puStack_30 = &UNK_0099fdf3;
      FUN_004bfd70(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x114),&UNK_009a0088,&puStack_3c);
      puStack_30 = &UNK_0099fdfe;
      FUN_00405a44(&pcStack_2c,&puStack_3c);
      puStack_30 = &UNK_0099fe09;
      FUN_004095b4(pcStack_2c,&puStack_28);
      puStack_30 = puStack_28;
      puStack_34 = &UNK_009a0000;
      puStack_38 = &UNK_0099fe2b;
      FUN_004bfd70(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x114),&UNK_009a0098,auStack_54);
      puStack_38 = &UNK_0099fe36;
      FUN_00405a44(&uStack_44,auStack_54);
      puStack_38 = &UNK_0099fe41;
      FUN_004095b4(uStack_44,&uStack_40);
      puStack_38 = (undefined *)uStack_40;
      puStack_3c = &UNK_0099fe51;
      FUN_00404c0c(&uStack_24,4);
      pcStack_2c = &UNK_0099fe68;
      uVar3 = FUN_0048ddf8(*(undefined4 *)(*(int *)(param_1 + 0x318) + 0x26c),uStack_8,uStack_24);
      puStack_28 = &UNK_0099fe76;
      FUN_0048cd28(uVar3,1);
      puStack_28 = &UNK_0099fe82;
      FUN_0048cd28(uVar3,0xc);
      puStack_28 = &UNK_0099fe8e;
      FUN_0048cd80(uVar3,0xe);
      puStack_28 = &UNK_0099fea0;
      FUN_004c1628(*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x114));
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
  }
  puStack_28 = &UNK_0099feba;
  uVar3 = FUN_0048e0f8(*(undefined4 *)(*(int *)(param_1 + 0x318) + 0x26c),0);
  puStack_28 = &UNK_0099fec1;
  FUN_0048d034(uVar3,1);
  puVar2 = puStack_1c;
  *in_FS_OFFSET = uStack_24;
  puStack_1c = &UNK_0099ff2a;
  puStack_20 = &UNK_0099fed6;
  FUN_00405b6c(auStack_54,uStack_24,puVar2);
  puStack_20 = &UNK_0099fee3;
  FUN_004048b8(&uStack_44,2);
  puStack_20 = &UNK_0099feeb;
  FUN_00405b6c(&puStack_3c);
  puStack_20 = &UNK_0099fef8;
  FUN_004048b8(&pcStack_2c,3);
  puStack_20 = &UNK_0099ff00;
  FUN_00404fb0(&puStack_20);
  puStack_20 = &UNK_0099ff08;
  FUN_00404894(&puStack_1c);
  puStack_20 = &UNK_0099ff15;
  FUN_004048b8(&stack0xffffffe8,2);
  puStack_20 = &UNK_0099ff22;
  FUN_004048b8(&stack0xfffffff0,2);
  return;
}

